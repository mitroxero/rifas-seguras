from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends, BackgroundTasks
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
import bcrypt
import jwt
import secrets
import io
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta
from contextlib import asynccontextmanager
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
)

# SendGrid
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

# Excel export
from openpyxl import Workbook
from fastapi.responses import StreamingResponse

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT
JWT_ALGORITHM = "HS256"

def get_jwt_secret():
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(hours=24), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Token inválido")
        user = await db.admin_users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name", "")}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")

# SendGrid helper
def send_confirmation_email(to_email: str, name: str, tickets: list, raffle_name: str, draw_date: str, total: float):
    try:
        sg = SendGridAPIClient(os.environ.get('SENDGRID_API_KEY'))
        tickets_str = ", ".join([str(t).zfill(5) for t in tickets])
        html = f"""
        <div style="background:#050505;color:#fff;padding:40px;font-family:Arial,sans-serif;max-width:600px;margin:auto;">
            <div style="text-align:center;border-bottom:2px solid #E5C158;padding-bottom:20px;margin-bottom:30px;">
                <h1 style="color:#E5C158;margin:0;">Pago Confirmado</h1>
            </div>
            <p>Hola <strong>{name}</strong>,</p>
            <p>Tu pago ha sido confirmado exitosamente. Tus boletos están registrados.</p>
            <div style="background:#141414;border:1px solid #E5C158;border-radius:8px;padding:20px;margin:20px 0;">
                <p><strong style="color:#E5C158;">Sorteo:</strong> {raffle_name}</p>
                <p><strong style="color:#E5C158;">Boletos:</strong> {tickets_str}</p>
                <p><strong style="color:#E5C158;">Fecha del sorteo:</strong> {draw_date}</p>
                <p><strong style="color:#E5C158;">Total pagado:</strong> ${total:.2f} MXN</p>
                <p><strong style="color:#E5C158;">Estatus:</strong> Pagado</p>
            </div>
            <p style="color:#A1A1AA;font-size:14px;">Guarda esta información. Puedes verificar tus boletos en cualquier momento en nuestro verificador oficial.</p>
        </div>
        """
        message = Mail(
            from_email=os.environ.get('SENDER_EMAIL'),
            to_emails=to_email,
            subject=f"Confirmación de compra - {raffle_name}",
            html_content=html
        )
        sg.send(message)
        logger.info(f"Confirmation email sent to {to_email}")
    except Exception as e:
        logger.error(f"Failed to send email: {e}")

# Seed admin
async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@sorteos.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin2025!")
    existing = await db.admin_users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.admin_users.insert_one({
            "email": admin_email, "password_hash": hashed,
            "name": "Administrador", "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info(f"Admin seeded: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.admin_users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        logger.info("Admin password updated")

# Release expired reservations
async def release_expired_tickets():
    now = datetime.now(timezone.utc).isoformat()
    result = await db.tickets.update_many(
        {"status": "reserved", "reserved_until": {"$lt": now}},
        {"$set": {"status": "available", "reserved_until": None, "order_id": None, "buyer_id": None}}
    )
    if result.modified_count > 0:
        logger.info(f"Released {result.modified_count} expired tickets")
    # Also check pending_payment orders that expired
    expired_orders = await db.orders.find({"payment_status": "pending", "expires_at": {"$lt": now}}).to_list(100)
    for order in expired_orders:
        order_id = str(order["_id"])
        await db.tickets.update_many(
            {"order_id": order_id, "status": {"$in": ["reserved", "pending_payment"]}},
            {"$set": {"status": "available", "reserved_until": None, "order_id": None, "buyer_id": None}}
        )
        await db.orders.update_one({"_id": order["_id"]}, {"$set": {"payment_status": "expired"}})

# Create indexes
async def create_indexes():
    await db.admin_users.create_index("email", unique=True)
    await db.raffles.create_index("slug", unique=True)
    await db.tickets.create_index([("raffle_id", 1), ("number", 1)])
    await db.tickets.create_index("status")
    await db.buyers.create_index("phone")
    await db.orders.create_index("payment_id")

@asynccontextmanager
async def lifespan(app: FastAPI):
    await seed_admin()
    await create_indexes()
    # Write test credentials
    os.makedirs("/app/memory", exist_ok=True)
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write("# Test Credentials\n\n")
        f.write(f"## Admin\n- Email: {os.environ.get('ADMIN_EMAIL', 'admin@sorteos.com')}\n")
        f.write(f"- Password: {os.environ.get('ADMIN_PASSWORD', 'Admin2025!')}\n")
        f.write("- Role: admin\n\n")
        f.write("## Auth Endpoints\n- POST /api/admin/auth/login\n- GET /api/admin/auth/me\n")
    yield
    client.close()

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

api = APIRouter(prefix="/api")

# ===================== PYDANTIC MODELS =====================

class RaffleCreate(BaseModel):
    title: str
    slug: str
    description: str = ""
    prize: str = ""
    prize_image: str = ""
    ticket_price: float = 100.0
    total_tickets: int = 1000
    start_number: int = 0
    draw_date: str = ""
    status: str = "active"
    permit_number: str = ""
    draw_method: str = ""
    terms: str = ""

class RaffleUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    prize: Optional[str] = None
    prize_image: Optional[str] = None
    ticket_price: Optional[float] = None
    draw_date: Optional[str] = None
    status: Optional[str] = None
    permit_number: Optional[str] = None
    draw_method: Optional[str] = None
    terms: Optional[str] = None

class ReserveRequest(BaseModel):
    raffle_id: str
    ticket_numbers: List[int]

class CheckoutRequest(BaseModel):
    order_id: str
    origin_url: str

class BuyerData(BaseModel):
    fullname: str
    phone: str
    email: str
    state: str
    city: str = ""

class OrderCreateRequest(BaseModel):
    raffle_id: str
    ticket_numbers: List[int]
    buyer: BuyerData

class AdminLogin(BaseModel):
    email: str
    password: str

class WinnerCreate(BaseModel):
    raffle_id: str
    ticket_number: int
    evidence_url: str = ""

# ===================== HELPER =====================

def serialize_doc(doc):
    if doc is None:
        return None
    doc["id"] = str(doc.pop("_id"))
    return doc

# ===================== PUBLIC ENDPOINTS =====================

@api.get("/")
async def root():
    return {"message": "Sorteos API"}

@api.get("/sorteos")
async def get_raffles():
    await release_expired_tickets()
    raffles = await db.raffles.find({"status": {"$in": ["active", "paused"]}}, {"_id": 0}).to_list(100)
    for r in raffles:
        total_sold = await db.tickets.count_documents({"raffle_id": r["id"], "status": {"$in": ["paid", "sold"]}})
        total_reserved = await db.tickets.count_documents({"raffle_id": r["id"], "status": {"$in": ["reserved", "pending_payment"]}})
        r["tickets_sold"] = total_sold
        r["tickets_reserved"] = total_reserved
        r["tickets_available"] = r["total_tickets"] - total_sold - total_reserved
    return raffles

@api.get("/sorteos/{slug}")
async def get_raffle_by_slug(slug: str):
    await release_expired_tickets()
    raffle = await db.raffles.find_one({"slug": slug}, {"_id": 0})
    if not raffle:
        raise HTTPException(status_code=404, detail="Sorteo no encontrado")
    total_sold = await db.tickets.count_documents({"raffle_id": raffle["id"], "status": {"$in": ["paid", "sold"]}})
    total_reserved = await db.tickets.count_documents({"raffle_id": raffle["id"], "status": {"$in": ["reserved", "pending_payment"]}})
    raffle["tickets_sold"] = total_sold
    raffle["tickets_reserved"] = total_reserved
    raffle["tickets_available"] = raffle["total_tickets"] - total_sold - total_reserved
    return raffle

@api.get("/sorteos/{raffle_id}/boletos")
async def get_raffle_tickets(raffle_id: str, page: int = 0, limit: int = 500):
    await release_expired_tickets()
    raffle = await db.raffles.find_one({"id": raffle_id}, {"_id": 0})
    if not raffle:
        raise HTTPException(status_code=404, detail="Sorteo no encontrado")
    # Get tickets that exist in DB (non-available ones)
    existing = await db.tickets.find(
        {"raffle_id": raffle_id, "status": {"$ne": "available"}},
        {"_id": 0, "number": 1, "status": 1}
    ).to_list(100000)
    status_map = {t["number"]: t["status"] for t in existing}
    # Generate all ticket numbers
    start = raffle.get("start_number", 0)
    total = raffle["total_tickets"]
    tickets = []
    for i in range(page * limit, min((page + 1) * limit, total)):
        num = start + i
        tickets.append({"number": num, "status": status_map.get(num, "available")})
    return {
        "tickets": tickets,
        "total": total,
        "page": page,
        "limit": limit,
        "has_more": (page + 1) * limit < total
    }

async def validate_raffle_active(raffle_id: str):
    raffle = await db.raffles.find_one({"id": raffle_id}, {"_id": 0})
    if not raffle:
        raise HTTPException(status_code=404, detail="Sorteo no encontrado")
    if raffle.get("status") != "active":
        raise HTTPException(status_code=400, detail="El sorteo no está activo")
    return raffle

async def validate_tickets_available(raffle_id: str, ticket_numbers: list):
    for num in ticket_numbers:
        existing = await db.tickets.find_one(
            {"raffle_id": raffle_id, "number": num, "status": {"$ne": "available"}}
        )
        if existing:
            raise HTTPException(status_code=400, detail=f"El boleto {num} no está disponible")

async def upsert_buyer(buyer_data: BuyerData) -> str:
    buyer = await db.buyers.find_one({"phone": buyer_data.phone})
    if buyer:
        await db.buyers.update_one({"_id": buyer["_id"]}, {"$set": {
            "fullname": buyer_data.fullname, "email": buyer_data.email,
            "state": buyer_data.state, "city": buyer_data.city
        }})
        return str(buyer["_id"])
    insert_result = await db.buyers.insert_one({
        "fullname": buyer_data.fullname, "phone": buyer_data.phone,
        "email": buyer_data.email, "state": buyer_data.state, "city": buyer_data.city,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return str(insert_result.inserted_id)

async def create_order_and_reserve(raffle_id: str, buyer_id: str, ticket_numbers: list, ticket_price: float, buyer: BuyerData):
    total = len(ticket_numbers) * ticket_price
    expires_at = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
    order_id = str(ObjectId())
    await db.orders.insert_one({
        "id": order_id, "raffle_id": raffle_id, "buyer_id": buyer_id,
        "total_amount": total, "payment_provider": "stripe",
        "payment_id": None, "payment_status": "pending",
        "ticket_numbers": ticket_numbers, "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc).isoformat(), "paid_at": None,
        "buyer_name": buyer.fullname, "buyer_phone": buyer.phone,
        "buyer_email": buyer.email, "buyer_state": buyer.state
    })
    for num in ticket_numbers:
        await db.tickets.update_one(
            {"raffle_id": raffle_id, "number": num},
            {"$set": {
                "raffle_id": raffle_id, "number": num,
                "status": "reserved", "reserved_until": expires_at,
                "order_id": order_id, "buyer_id": buyer_id,
                "created_at": datetime.now(timezone.utc).isoformat()
            }},
            upsert=True
        )
    return order_id, total, expires_at

@api.post("/boletos/reservar")
async def reserve_tickets(req: OrderCreateRequest):
    await release_expired_tickets()
    raffle = await validate_raffle_active(req.raffle_id)
    await validate_tickets_available(req.raffle_id, req.ticket_numbers)
    buyer_id = await upsert_buyer(req.buyer)
    order_id, total, expires_at = await create_order_and_reserve(
        req.raffle_id, buyer_id, req.ticket_numbers, raffle["ticket_price"], req.buyer
    )
    return {"order_id": order_id, "total": total, "expires_at": expires_at, "tickets": req.ticket_numbers}

@api.post("/checkout/crear")
async def create_checkout(req: CheckoutRequest, http_request: Request):
    order = await db.orders.find_one({"id": req.order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    if order["payment_status"] not in ["pending"]:
        raise HTTPException(status_code=400, detail="Esta orden ya fue procesada")

    raffle = await db.raffles.find_one({"id": order["raffle_id"]}, {"_id": 0})
    raffle_slug = raffle["slug"] if raffle else ""

    amount = float(order["total_amount"])
    origin = req.origin_url.rstrip("/")
    success_url = f"{origin}/pago/exitoso?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/sorteo/{raffle_slug}/boletos"

    api_key = os.environ.get("STRIPE_API_KEY")
    host_url = str(http_request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)

    checkout_req = CheckoutSessionRequest(
        amount=amount, currency="mxn",
        success_url=success_url, cancel_url=cancel_url,
        metadata={"order_id": req.order_id, "raffle_id": order["raffle_id"]}
    )
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_req)

    # Create payment transaction
    await db.payment_transactions.insert_one({
        "session_id": session.session_id, "order_id": req.order_id,
        "amount": amount, "currency": "mxn",
        "metadata": {"order_id": req.order_id, "raffle_id": order["raffle_id"]},
        "payment_status": "initiated",
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    # Update order with payment session
    await db.orders.update_one(
        {"id": req.order_id},
        {"$set": {"payment_id": session.session_id, "payment_status": "pending_payment"}}
    )
    # Update tickets to pending_payment
    await db.tickets.update_many(
        {"order_id": req.order_id},
        {"$set": {"status": "pending_payment"}}
    )

    return {"url": session.url, "session_id": session.session_id}

@api.get("/checkout/status/{session_id}")
async def check_checkout_status(session_id: str):
    # Check if already processed
    tx = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not tx:
        raise HTTPException(status_code=404, detail="Transacción no encontrada")
    if tx["payment_status"] == "paid":
        order = await db.orders.find_one({"id": tx["order_id"]}, {"_id": 0})
        return {"payment_status": "paid", "order": order}

    # Poll Stripe
    api_key = os.environ.get("STRIPE_API_KEY")
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
    status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)

    if status.payment_status == "paid":
        await process_successful_payment(tx["order_id"], session_id)
        order = await db.orders.find_one({"id": tx["order_id"]}, {"_id": 0})
        return {"payment_status": "paid", "order": order}
    elif status.status == "expired":
        await db.payment_transactions.update_one(
            {"session_id": session_id}, {"$set": {"payment_status": "expired"}}
        )
        return {"payment_status": "expired"}

    return {"payment_status": "pending", "status": status.status}

async def process_successful_payment(order_id: str, session_id: str):
    # Prevent double processing
    tx = await db.payment_transactions.find_one({"session_id": session_id, "payment_status": "paid"})
    if tx:
        return

    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {"payment_status": "paid", "paid_at": datetime.now(timezone.utc).isoformat()}}
    )
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        return

    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"payment_status": "paid", "paid_at": datetime.now(timezone.utc).isoformat()}}
    )
    await db.tickets.update_many(
        {"order_id": order_id},
        {"$set": {"status": "paid", "paid_at": datetime.now(timezone.utc).isoformat()}}
    )

    # Send confirmation email
    raffle = await db.raffles.find_one({"id": order["raffle_id"]}, {"_id": 0})
    if order.get("buyer_email") and raffle:
        try:
            send_confirmation_email(
                order["buyer_email"], order.get("buyer_name", ""),
                order.get("ticket_numbers", []), raffle.get("title", ""),
                raffle.get("draw_date", ""), order["total_amount"]
            )
        except Exception as e:
            logger.error(f"Email send error: {e}")

@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    try:
        api_key = os.environ.get("STRIPE_API_KEY")
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
        webhook_response = await stripe_checkout.handle_webhook(body, sig)
        logger.info(f"Webhook event: {webhook_response.event_type} session: {webhook_response.session_id}")

        if webhook_response.payment_status == "paid":
            order_id = webhook_response.metadata.get("order_id", "")
            if order_id:
                await process_successful_payment(order_id, webhook_response.session_id)

        await db.payment_events.insert_one({
            "provider": "stripe", "event_type": webhook_response.event_type,
            "session_id": webhook_response.session_id,
            "payment_status": webhook_response.payment_status,
            "metadata": webhook_response.metadata,
            "processed_at": datetime.now(timezone.utc).isoformat()
        })
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error", "detail": str(e)}

@api.get("/verificar")
async def verify_tickets(dato: str = ""):
    if not dato:
        raise HTTPException(status_code=400, detail="Ingresa un número de boleto o WhatsApp")
    results = []
    # Try as ticket number
    if dato.isdigit() and len(dato) <= 6:
        num = int(dato)
        tickets = await db.tickets.find({"number": num, "status": {"$in": ["paid", "reserved", "pending_payment"]}}, {"_id": 0}).to_list(100)
        for t in tickets:
            order = await db.orders.find_one({"id": t.get("order_id")}, {"_id": 0})
            if order:
                results.append({
                    "name": order.get("buyer_name", ""),
                    "tickets": order.get("ticket_numbers", []),
                    "state": order.get("buyer_state", ""),
                    "status": t.get("status", ""),
                    "raffle_id": t.get("raffle_id", "")
                })
    # Try as phone
    if not results:
        phone = dato.replace("+", "").replace(" ", "").replace("-", "")
        orders = await db.orders.find(
            {"buyer_phone": {"$regex": phone}, "payment_status": {"$in": ["paid", "pending", "pending_payment"]}},
            {"_id": 0}
        ).to_list(100)
        for order in orders:
            raffle = await db.raffles.find_one({"id": order.get("raffle_id")}, {"_id": 0})
            results.append({
                "name": order.get("buyer_name", ""),
                "tickets": order.get("ticket_numbers", []),
                "state": order.get("buyer_state", ""),
                "status": order.get("payment_status", ""),
                "raffle_name": raffle.get("title", "") if raffle else "",
                "raffle_id": order.get("raffle_id", "")
            })
    return {"results": results, "query": dato}

@api.get("/ganadores")
async def get_winners():
    winners = await db.winners.find({}, {"_id": 0}).to_list(100)
    for w in winners:
        raffle = await db.raffles.find_one({"id": w.get("raffle_id")}, {"_id": 0})
        if raffle:
            w["raffle_title"] = raffle.get("title", "")
            w["prize"] = raffle.get("prize", "")
    return winners

@api.get("/orden/{order_id}")
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    raffle = await db.raffles.find_one({"id": order.get("raffle_id")}, {"_id": 0})
    return {"order": order, "raffle": raffle}

# ===================== ADMIN AUTH =====================

@api.post("/admin/auth/login")
async def admin_login(req: AdminLogin):
    email = req.email.lower().strip()
    user = await db.admin_users.find_one({"email": email})
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    token = create_access_token(str(user["_id"]), email)
    return {"token": token, "email": email, "name": user.get("name", "")}

@api.get("/admin/auth/me")
async def admin_me(admin: dict = Depends(get_current_admin)):
    return admin

# ===================== ADMIN SORTEOS =====================

@api.get("/admin/sorteos")
async def admin_list_raffles(admin: dict = Depends(get_current_admin)):
    raffles = await db.raffles.find({}, {"_id": 0}).to_list(100)
    for r in raffles:
        total_sold = await db.tickets.count_documents({"raffle_id": r["id"], "status": {"$in": ["paid", "sold"]}})
        total_reserved = await db.tickets.count_documents({"raffle_id": r["id"], "status": {"$in": ["reserved", "pending_payment"]}})
        r["tickets_sold"] = total_sold
        r["tickets_reserved"] = total_reserved
        r["tickets_available"] = r["total_tickets"] - total_sold - total_reserved
    return raffles

@api.post("/admin/sorteos")
async def admin_create_raffle(req: RaffleCreate, admin: dict = Depends(get_current_admin)):
    existing = await db.raffles.find_one({"slug": req.slug})
    if existing:
        raise HTTPException(status_code=400, detail="El slug ya existe")
    raffle_id = str(ObjectId())
    doc = req.model_dump()
    doc["id"] = raffle_id
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.raffles.insert_one(doc)
    return {"id": raffle_id, **{k: v for k, v in doc.items() if k != "_id"}}

@api.put("/admin/sorteos/{raffle_id}")
async def admin_update_raffle(raffle_id: str, req: RaffleUpdate, admin: dict = Depends(get_current_admin)):
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    result = await db.raffles.update_one({"id": raffle_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Sorteo no encontrado")
    raffle = await db.raffles.find_one({"id": raffle_id}, {"_id": 0})
    return raffle

@api.delete("/admin/sorteos/{raffle_id}")
async def admin_delete_raffle(raffle_id: str, admin: dict = Depends(get_current_admin)):
    result = await db.raffles.delete_one({"id": raffle_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sorteo no encontrado")
    return {"status": "deleted"}

# ===================== ADMIN BOLETOS =====================

@api.get("/admin/boletos")
async def admin_list_tickets(raffle_id: str = "", status: str = "", search: str = "", page: int = 0, limit: int = 50, admin: dict = Depends(get_current_admin)):
    query = {}
    if raffle_id:
        query["raffle_id"] = raffle_id
    if status:
        query["status"] = status
    if search:
        if search.isdigit():
            query["number"] = int(search)
    tickets = await db.tickets.find(query, {"_id": 0}).skip(page * limit).limit(limit).to_list(limit)
    total = await db.tickets.count_documents(query)
    return {"tickets": tickets, "total": total, "page": page}

@api.put("/admin/boletos/{raffle_id}/{number}")
async def admin_update_ticket(raffle_id: str, number: int, status: str, admin: dict = Depends(get_current_admin)):
    await db.tickets.update_one(
        {"raffle_id": raffle_id, "number": number},
        {"$set": {"status": status}},
        upsert=True
    )
    return {"status": "updated"}

# ===================== ADMIN ORDENES =====================

@api.get("/admin/ordenes")
async def admin_list_orders(raffle_id: str = "", payment_status: str = "", page: int = 0, limit: int = 50, admin: dict = Depends(get_current_admin)):
    query = {}
    if raffle_id:
        query["raffle_id"] = raffle_id
    if payment_status:
        query["payment_status"] = payment_status
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).skip(page * limit).limit(limit).to_list(limit)
    total = await db.orders.count_documents(query)
    return {"orders": orders, "total": total, "page": page}

# ===================== ADMIN PARTICIPANTES =====================

@api.get("/admin/participantes")
async def admin_list_participants(search: str = "", page: int = 0, limit: int = 50, admin: dict = Depends(get_current_admin)):
    query = {}
    if search:
        query = {"$or": [
            {"fullname": {"$regex": search, "$options": "i"}},
            {"phone": {"$regex": search}},
            {"email": {"$regex": search, "$options": "i"}}
        ]}
    buyers = await db.buyers.find(query, {"_id": 0}).skip(page * limit).limit(limit).to_list(limit)
    total = await db.buyers.count_documents(query)
    # Add purchase history
    for b in buyers:
        orders = await db.orders.find({"buyer_phone": b.get("phone")}, {"_id": 0}).to_list(100)
        b["orders_count"] = len(orders)
        b["total_spent"] = sum(o.get("total_amount", 0) for o in orders if o.get("payment_status") == "paid")
    return {"participants": buyers, "total": total}

# ===================== ADMIN GANADORES =====================

@api.get("/admin/ganadores")
async def admin_list_winners(admin: dict = Depends(get_current_admin)):
    return await db.winners.find({}, {"_id": 0}).to_list(100)

@api.post("/admin/ganadores")
async def admin_create_winner(req: WinnerCreate, admin: dict = Depends(get_current_admin)):
    raffle = await db.raffles.find_one({"id": req.raffle_id}, {"_id": 0})
    if not raffle:
        raise HTTPException(status_code=404, detail="Sorteo no encontrado")
    ticket = await db.tickets.find_one({"raffle_id": req.raffle_id, "number": req.ticket_number}, {"_id": 0})
    order = await db.orders.find_one({"id": ticket.get("order_id")}, {"_id": 0}) if ticket else None
    winner_doc = {
        "id": str(ObjectId()), "raffle_id": req.raffle_id,
        "ticket_number": req.ticket_number,
        "winner_name": order.get("buyer_name", "Desconocido") if order else "Desconocido",
        "winner_state": order.get("buyer_state", "") if order else "",
        "evidence_url": req.evidence_url,
        "prize_delivered": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.winners.insert_one(winner_doc)
    return {k: v for k, v in winner_doc.items() if k != "_id"}

# ===================== ADMIN DASHBOARD =====================

@api.get("/admin/dashboard")
async def admin_dashboard(admin: dict = Depends(get_current_admin)):
    await release_expired_tickets()
    raffles = await db.raffles.find({}, {"_id": 0}).to_list(100)
    stats = []
    total_revenue = 0
    total_sold = 0
    total_available = 0
    total_reserved = 0
    total_pending = 0
    for r in raffles:
        sold = await db.tickets.count_documents({"raffle_id": r["id"], "status": {"$in": ["paid", "sold"]}})
        reserved = await db.tickets.count_documents({"raffle_id": r["id"], "status": {"$in": ["reserved", "pending_payment"]}})
        paid_orders = await db.orders.find({"raffle_id": r["id"], "payment_status": "paid"}, {"_id": 0}).to_list(10000)
        revenue = sum(o.get("total_amount", 0) for o in paid_orders)
        pending = await db.orders.count_documents({"raffle_id": r["id"], "payment_status": {"$in": ["pending", "pending_payment"]}})
        stats.append({
            "raffle_id": r["id"], "title": r["title"],
            "sold": sold, "reserved": reserved,
            "available": r["total_tickets"] - sold - reserved,
            "revenue": revenue, "pending_orders": pending
        })
        total_revenue += revenue
        total_sold += sold
        total_available += r["total_tickets"] - sold - reserved
        total_reserved += reserved
        total_pending += pending
    return {
        "total_revenue": total_revenue, "total_sold": total_sold,
        "total_available": total_available, "total_reserved": total_reserved,
        "total_pending": total_pending, "raffles": stats,
        "total_raffles": len(raffles)
    }

# ===================== ADMIN REPORTES =====================

@api.get("/admin/reportes/excel")
async def admin_export_excel(raffle_id: str = "", admin: dict = Depends(get_current_admin)):
    query = {}
    if raffle_id:
        query["raffle_id"] = raffle_id
    orders = await db.orders.find({**query, "payment_status": "paid"}, {"_id": 0}).to_list(10000)

    wb = Workbook()
    ws = wb.active
    ws.title = "Ventas"
    ws.append(["Orden", "Nombre", "WhatsApp", "Email", "Estado", "Boletos", "Total", "Fecha de Pago", "Estatus"])
    for o in orders:
        ws.append([
            o.get("id", ""), o.get("buyer_name", ""), o.get("buyer_phone", ""),
            o.get("buyer_email", ""), o.get("buyer_state", ""),
            ", ".join([str(n).zfill(5) for n in o.get("ticket_numbers", [])]),
            o.get("total_amount", 0), o.get("paid_at", ""), o.get("payment_status", "")
        ])
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=reporte_ventas.xlsx"}
    )

app.include_router(api)
