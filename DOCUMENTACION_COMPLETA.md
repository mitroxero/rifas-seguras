# ============================================================================
# SORTEOS PREMIUM - DOCUMENTACION COMPLETA DE ARCHIVOS
# Plataforma de Sorteos/Rifas en Linea
# Fecha: 2026-04-24
# Stack: React 19 + FastAPI + MongoDB + Stripe + SendGrid
# ============================================================================

================================================================================
INDICE DE ARCHIVOS
================================================================================

BACKEND (FastAPI + MongoDB):
  1. /app/backend/.env                    - Variables de entorno del servidor
  2. /app/backend/server.py               - Servidor principal (777 lineas)

FRONTEND - CONFIGURACION:
  3. /app/frontend/.env                   - Variables de entorno del frontend
  4. /app/frontend/src/index.css           - Estilos globales + tema Shadcn
  5. /app/frontend/src/App.css             - Estilos minimos (Tailwind maneja todo)
  6. /app/frontend/src/App.js              - Enrutador principal de la aplicacion
  7. /app/frontend/src/lib/api.js          - Cliente API centralizado (Axios)

FRONTEND - COMPONENTES REUTILIZABLES:
  8. /app/frontend/src/components/Layout.jsx           - Layout publico (header, footer, nav)
  9. /app/frontend/src/components/TicketComponents.jsx  - Grid de boletos, leyenda, resumen
  10. /app/frontend/src/hooks/useTicketSelector.js      - Hook custom para selector de boletos

FRONTEND - PAGINAS PUBLICAS:
  11. /app/frontend/src/pages/HomePage.jsx              - Pagina de inicio (hero + trust)
  12. /app/frontend/src/pages/RafflePage.jsx             - Detalle del sorteo activo
  13. /app/frontend/src/pages/NumberSelectorPage.jsx     - Selector de numeros (pagina critica)
  14. /app/frontend/src/pages/CheckoutPage.jsx           - Formulario de datos + pago
  15. /app/frontend/src/pages/ConfirmationPage.jsx       - Confirmacion de pago
  16. /app/frontend/src/pages/VerifierPage.jsx           - Verificador de boletos
  17. /app/frontend/src/pages/WinnersPage.jsx            - Ganadores anteriores
  18. /app/frontend/src/pages/HowToPage.jsx              - Como participar (pasos)
  19. /app/frontend/src/pages/FAQPage.jsx                - Preguntas frecuentes (accordion)
  20. /app/frontend/src/pages/TermsPage.jsx              - Terminos y condiciones

FRONTEND - PANEL ADMINISTRATIVO:
  21. /app/frontend/src/pages/admin/AdminLogin.jsx       - Login admin (JWT)
  22. /app/frontend/src/pages/admin/AdminLayout.jsx      - Layout admin (sidebar + outlet)
  23. /app/frontend/src/pages/admin/Dashboard.jsx        - Dashboard con estadisticas
  24. /app/frontend/src/pages/admin/RafflesAdmin.jsx     - CRUD de sorteos
  25. /app/frontend/src/pages/admin/OrdersAdmin.jsx      - Vista de ordenes
  26. /app/frontend/src/pages/admin/ParticipantsAdmin.jsx - Vista de participantes
  27. /app/frontend/src/pages/admin/WinnersAdmin.jsx     - Gestion de ganadores
  28. /app/frontend/src/pages/admin/ReportsAdmin.jsx     - Exportacion Excel

================================================================================
COLECCIONES DE MONGODB
================================================================================

- admin_users     : Usuarios admin con password_hash bcrypt
- raffles         : Sorteos con slug, premio, precio, total boletos, estado
- tickets         : Boletos individuales con estados (available/reserved/pending_payment/paid/sold)
- buyers          : Compradores con nombre, telefono, email, estado, ciudad
- orders          : Ordenes de compra con boletos, monto, estado de pago
- payment_transactions : Transacciones de Stripe con session_id y status
- payment_events  : Eventos de webhook de Stripe
- winners         : Ganadores registrados con evidencia

================================================================================
ENDPOINTS DE LA API (prefijo /api)
================================================================================

PUBLICOS:
  GET  /api/                              - Health check
  GET  /api/sorteos                       - Lista sorteos activos con contadores
  GET  /api/sorteos/{slug}                - Detalle sorteo por slug
  GET  /api/sorteos/{raffle_id}/boletos   - Grid de boletos paginado (500/pagina)
  POST /api/boletos/reservar              - Reservar boletos (15 min timeout)
  POST /api/checkout/crear                - Crear sesion Stripe Checkout
  GET  /api/checkout/status/{session_id}  - Polling estado de pago
  GET  /api/verificar?dato=               - Verificar boletos por numero o WhatsApp
  GET  /api/ganadores                     - Lista de ganadores publicos
  GET  /api/orden/{order_id}              - Detalle de orden

WEBHOOK:
  POST /api/webhook/stripe                - Recibe confirmaciones de Stripe

ADMIN AUTH:
  POST /api/admin/auth/login              - Login con email/password → JWT
  GET  /api/admin/auth/me                 - Perfil admin autenticado

ADMIN CRUD:
  GET  /api/admin/sorteos                 - Listar todos los sorteos
  POST /api/admin/sorteos                 - Crear sorteo
  PUT  /api/admin/sorteos/{id}            - Actualizar sorteo
  DEL  /api/admin/sorteos/{id}            - Eliminar sorteo
  GET  /api/admin/boletos                 - Listar boletos con filtros
  PUT  /api/admin/boletos/{raffle}/{num}  - Cambiar estado de boleto
  GET  /api/admin/ordenes                 - Listar ordenes con filtros
  GET  /api/admin/participantes           - Listar compradores con busqueda
  GET  /api/admin/ganadores               - Listar ganadores
  POST /api/admin/ganadores               - Registrar ganador
  GET  /api/admin/dashboard               - Estadisticas generales
  GET  /api/admin/reportes/excel          - Exportar ventas a Excel

================================================================================
FLUJO DE PAGO COMPLETO
================================================================================

1. Usuario selecciona boletos en NumberSelectorPage
2. Navega a CheckoutPage con datos de seleccion (via React Router state)
3. Llena formulario: nombre, WhatsApp, email, estado, ciudad
4. POST /api/boletos/reservar → crea buyer, order, reserva tickets 15 min
5. POST /api/checkout/crear → crea sesion Stripe, payment_transaction
6. Redirect a Stripe Checkout (hosted page)
7. Stripe procesa pago → redirect a /pago/exitoso?session_id=XXX
8. ConfirmationPage hace polling GET /api/checkout/status/{session_id}
9. Backend verifica con Stripe, actualiza payment_transaction, order, tickets
10. Si pagado: envia email de confirmacion via SendGrid
11. Frontend muestra confirmacion con boletos registrados

================================================================================
ESTADOS DE BOLETOS
================================================================================

  available        → Disponible para seleccion
  reserved         → Apartado temporalmente (15 min timeout)
  pending_payment  → Sesion de pago creada en Stripe
  paid             → Pago confirmado por Stripe
  sold             → Alias de pagado (bloqueado definitivamente)
  expired          → Reserva vencida (liberado automaticamente)

================================================================================
MEJORAS APLICADAS (Code Quality Review)
================================================================================

1. SEGURIDAD: sessionStorage en vez de localStorage para tokens admin
   - Archivos: api.js, AdminLogin.jsx, AdminLayout.jsx
   - Razon: sessionStorage se limpia al cerrar pestana, menor superficie XSS

2. REFACTORIZACION NumberSelectorPage (complejidad ciclomatica 32 → ~12):
   - Extraido: useTicketSelector.js (hook custom con toda la logica de datos)
   - Extraido: TicketComponents.jsx (TicketGrid memo, TicketLegend, SelectionSummary)
   - NumberSelectorPage ahora solo orquesta UI sin logica de negocio

3. CATCH BLOCKS vacios reemplazados con console.error en todos los archivos:
   - HomePage, RafflePage, WinnersPage, Dashboard, RafflesAdmin, OrdersAdmin,
     ParticipantsAdmin, WinnersAdmin, ReportsAdmin, ConfirmationPage

4. ARRAY INDEX KEYS reemplazados con IDs unicos:
   - HomePage: trust blocks usan id semantico (secure-payment, unique-tickets, etc.)
   - RafflePage: detail cards usan id (prize, price, date, total)
   - HowToPage: steps usan id (choose, numbers, pay, confirm, wait)
   - FAQPage: faqs usan id (confirm, no-pay, multiple, etc.)
   - Dashboard: cards usan id (revenue, sold, available, etc.)

5. TERNARIOS ANIDADOS eliminados en ConfirmationPage:
   - Extraidas funciones: getErrorContent(), SuccessView, ErrorView
   - Componente principal ahora usa composicion limpia

6. BACKEND reserve_tickets() refactorizado (60 lineas → 3 helpers):
   - validate_raffle_active(): valida sorteo existe y esta activo
   - validate_tickets_available(): valida boletos disponibles
   - upsert_buyer(): crea o actualiza comprador
   - create_order_and_reserve(): crea orden y reserva boletos

7. VARIABLE NO USADA eliminada en admin_update_ticket (lint fix)

8. SHADCN SELECT en ReportsAdmin: reemplazo de <select> nativo por componente
   Shadcn para consistencia visual con el tema dark/gold

================================================================================
MEJORAS PENDIENTES (BACKLOG)
================================================================================

P0 - CRITICAS PARA PRODUCCION:
  - Restringir CORS_ORIGINS al dominio real del frontend
  - Agregar rate-limiting en /api/admin/auth/login (brute force protection)
  - Configurar clave real de Stripe (reemplazar sk_test_emergent)
  - Verificar dominio del sender en SendGrid para envio real
  - Agregar HTTPS enforcement

P1 - IMPORTANTES:
  - Background job (cron) para release_expired_tickets (actualmente lazy)
  - Dividir server.py en modulos: routers/public.py, routers/admin.py, etc.
  - Notificaciones WhatsApp via Twilio
  - Descarga de comprobante PDF
  - Validacion de telefono mexicano (10 digitos, formato)
  - Rate limiting general en API

P2 - DESEABLES:
  - WebSocket para contadores en tiempo real
  - Graficas con Recharts en dashboard admin
  - Soporte multi-sorteo en homepage
  - Botones de compartir en redes sociales
  - i18n bilingue (español/ingles)
  - PWA para mobile
  - Virtualizacion del grid para >1000 boletos (react-window)

================================================================================
CREDENCIALES DE PRUEBA
================================================================================

Admin:
  Email:    admin@sorteos.com
  Password: Admin2025!
  URL:      /admin/login

Sorteo Demo:
  Titulo: Camioneta Toyota Hilux 2026
  Slug:   camioneta-toyota-hilux-2026
  Precio: $150 MXN por boleto
  Total:  500 boletos
  Fecha:  15 de Junio 2026

================================================================================
PALETA DE COLORES Y TIPOGRAFIA
================================================================================

Colores:
  --bg-main:     #050505  (fondo principal)
  --bg-surface:  #0C0C0C  (superficies elevadas)
  --bg-elevated: #141414  (cards, modals)
  --gold:        #E5C158  (acento principal)
  --gold-light:  #FBE698  (hover dorado)
  --gold-dark:   #B8860B  (gradientes)
  --text:        #FFFFFF  (texto principal)
  --text-muted:  #A1A1AA  (texto secundario)

Tipografia:
  Headings: Playfair Display (serif, elegante)
  Body:     Outfit (sans-serif, moderno)
  Mono:     JetBrains Mono (numeros de boletos)

================================================================================
DEPENDENCIAS CLAVE
================================================================================

Backend (Python):
  - fastapi, uvicorn, motor (MongoDB async)
  - emergentintegrations (Stripe Checkout)
  - sendgrid (emails)
  - bcrypt, pyjwt (autenticacion)
  - openpyxl (exportacion Excel)

Frontend (Node.js):
  - react 19, react-router-dom 7
  - tailwindcss 3, shadcn/ui components
  - framer-motion (animaciones)
  - @phosphor-icons/react (iconos)
  - axios (HTTP client)
  - recharts (graficas - instalado, no usado aun)

================================================================================
FIN DEL DOCUMENTO
================================================================================
