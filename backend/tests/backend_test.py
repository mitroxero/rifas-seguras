"""Backend API tests for the raffle/sorteos platform."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://rifas-seguras.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@sorteos.com"
ADMIN_PASSWORD = "Admin2025!"
SLUG = "camioneta-toyota-hilux-2026"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(session):
    r = session.post(f"{API}/admin/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "token" in data and data["token"]
    return data["token"]


@pytest.fixture(scope="session")
def admin_session(session, admin_token):
    session.headers.update({"Authorization": f"Bearer {admin_token}"})
    return session


@pytest.fixture(scope="session")
def raffle(session):
    r = session.get(f"{API}/sorteos/{SLUG}")
    assert r.status_code == 200
    return r.json()


# ===================== Public endpoints =====================

class TestPublic:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        assert "message" in r.json()

    def test_list_sorteos(self, session):
        r = session.get(f"{API}/sorteos")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert any(x.get("slug") == SLUG for x in data)
        d = next(x for x in data if x["slug"] == SLUG)
        for k in ["tickets_sold", "tickets_reserved", "tickets_available", "total_tickets", "ticket_price"]:
            assert k in d

    def test_get_sorteo_by_slug(self, session, raffle):
        assert raffle["slug"] == SLUG
        assert raffle["total_tickets"] == 500
        assert raffle["ticket_price"] == 150.0
        assert "id" in raffle

    def test_get_sorteo_404(self, session):
        r = session.get(f"{API}/sorteos/no-existe-xyz")
        assert r.status_code == 404

    def test_get_tickets(self, session, raffle):
        r = session.get(f"{API}/sorteos/{raffle['id']}/boletos?page=0&limit=50")
        assert r.status_code == 200
        d = r.json()
        assert d["total"] == 500
        assert len(d["tickets"]) == 50
        # start_number is 1
        assert d["tickets"][0]["number"] == 1
        assert d["tickets"][0]["status"] in ["available", "reserved", "pending_payment", "paid", "sold"]
        assert d["has_more"] is True

    def test_verify_empty(self, session):
        r = session.get(f"{API}/verificar")
        assert r.status_code == 400

    def test_verify_by_number(self, session):
        r = session.get(f"{API}/verificar?dato=1")
        assert r.status_code == 200
        d = r.json()
        assert "results" in d and isinstance(d["results"], list)
        assert d["query"] == "1"

    def test_verify_by_phone(self, session):
        r = session.get(f"{API}/verificar?dato=5551234567")
        assert r.status_code == 200
        assert "results" in r.json()

    def test_winners(self, session):
        r = session.get(f"{API}/ganadores")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ===================== Reserve & order flow =====================

class TestReserveFlow:
    def test_reserve_requires_valid_raffle(self, session):
        payload = {
            "raffle_id": "nonexistent",
            "ticket_numbers": [1, 2],
            "buyer": {
                "fullname": "TEST_User",
                "phone": "5551112233",
                "email": "TEST_reserve@example.com",
                "state": "CDMX",
                "city": "CDMX"
            }
        }
        r = session.post(f"{API}/boletos/reservar", json=payload)
        assert r.status_code in [400, 404]

    def test_reserve_success_and_verify(self, session, raffle):
        # pick likely-unused tickets at high end
        nums = [497, 498, 499]
        payload = {
            "raffle_id": raffle["id"],
            "ticket_numbers": nums,
            "buyer": {
                "fullname": "TEST_Reserve User",
                "phone": "5559998877",
                "email": "TEST_reserve@example.com",
                "state": "Jalisco",
                "city": "GDL"
            }
        }
        r = session.post(f"{API}/boletos/reservar", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "order_id" in data
        order_id = data["order_id"]

        # GET order back
        r2 = session.get(f"{API}/orden/{order_id}")
        assert r2.status_code == 200
        od = r2.json()
        assert od["order"]["id"] == order_id
        assert set(od["order"]["ticket_numbers"]) == set(nums)

        # Tickets should now be in reserved state
        r3 = session.get(f"{API}/sorteos/{raffle['id']}/boletos?page=0&limit=500")
        t_map = {t["number"]: t["status"] for t in r3.json()["tickets"]}
        for n in nums:
            assert t_map[n] in ["reserved", "pending_payment"], f"Ticket {n} state: {t_map[n]}"

        # Verify by phone should include them
        r4 = session.get(f"{API}/verificar?dato=5559998877")
        assert r4.status_code == 200
        res = r4.json()["results"]
        assert len(res) >= 1

    def test_reserve_conflict(self, session, raffle):
        # Same ticket twice should fail on second
        payload = {
            "raffle_id": raffle["id"],
            "ticket_numbers": [497],
            "buyer": {
                "fullname": "TEST_Conflict",
                "phone": "5550000001",
                "email": "TEST_conflict@example.com",
                "state": "CDMX"
            }
        }
        r = session.post(f"{API}/boletos/reservar", json=payload)
        assert r.status_code in [400, 409], r.text


# ===================== Admin =====================

class TestAdmin:
    def test_admin_login_wrong(self, session):
        r = session.post(f"{API}/admin/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_admin_me(self, admin_session):
        r = admin_session.get(f"{API}/admin/auth/me")
        assert r.status_code == 200
        assert r.json().get("email") == ADMIN_EMAIL

    def test_admin_me_unauth(self, session):
        s = requests.Session()
        r = s.get(f"{API}/admin/auth/me")
        assert r.status_code in [401, 403]

    def test_admin_dashboard(self, admin_session):
        r = admin_session.get(f"{API}/admin/dashboard")
        assert r.status_code == 200
        d = r.json()
        # Some expected stats keys
        assert isinstance(d, dict)

    def test_admin_list_raffles(self, admin_session):
        r = admin_session.get(f"{API}/admin/sorteos")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert any(x["slug"] == SLUG for x in data)

    def test_admin_raffle_crud(self, admin_session):
        # Create
        payload = {
            "title": "TEST_Sorteo Temporal",
            "slug": "test-sorteo-temporal-xyz",
            "description": "Test",
            "prize": "Premio Test",
            "ticket_price": 100.0,
            "total_tickets": 50,
            "start_number": 1,
            "draw_date": "2026-12-31",
            "status": "active",
        }
        r = admin_session.post(f"{API}/admin/sorteos", json=payload)
        assert r.status_code in [200, 201], r.text
        created = r.json()
        rid = created.get("id") or created.get("raffle_id")
        assert rid

        # Update
        r2 = admin_session.put(f"{API}/admin/sorteos/{rid}", json={"title": "TEST_Updated"})
        assert r2.status_code == 200

        # Verify update
        r3 = admin_session.get(f"{API}/admin/sorteos")
        updated = next((x for x in r3.json() if x["id"] == rid), None)
        assert updated is not None
        assert updated["title"] == "TEST_Updated"

        # Delete
        r4 = admin_session.delete(f"{API}/admin/sorteos/{rid}")
        assert r4.status_code in [200, 204]

    def test_admin_orders(self, admin_session):
        r = admin_session.get(f"{API}/admin/ordenes")
        assert r.status_code == 200

    def test_admin_participants(self, admin_session):
        r = admin_session.get(f"{API}/admin/participantes")
        assert r.status_code == 200

    def test_admin_winners(self, admin_session):
        r = admin_session.get(f"{API}/admin/ganadores")
        assert r.status_code == 200

    def test_admin_reports_excel(self, admin_session):
        r = admin_session.get(f"{API}/admin/reportes/excel")
        assert r.status_code == 200
        ct = r.headers.get("content-type", "")
        assert "spreadsheet" in ct or "excel" in ct or "octet-stream" in ct, f"CT was {ct}"

    def test_admin_tickets_list(self, admin_session, raffle):
        r = admin_session.get(f"{API}/admin/boletos?raffle_id={raffle['id']}&limit=10")
        assert r.status_code == 200
