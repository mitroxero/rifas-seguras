# SorteosPremium - PRD

## Problem Statement
Plataforma completa de sorteos/rifas en línea con selección de números, reserva temporal, pago por Stripe, confirmación por webhook, verificador de boletos y panel administrativo. Estilo luxury Dubai negro y dorado. 100% en español.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI + Framer Motion + Phosphor Icons
- **Backend**: FastAPI + Motor (MongoDB async) + emergentintegrations (Stripe)
- **DB**: MongoDB (collections: raffles, tickets, buyers, orders, payment_transactions, payment_events, winners, admin_users)
- **Payment**: Stripe Checkout via emergentintegrations library
- **Email**: SendGrid for purchase confirmation emails
- **Auth**: JWT with bcrypt for admin panel

## User Personas
1. **Participante**: Compra boletos, verifica estado, recibe confirmación
2. **Administrador**: Gestiona sorteos, boletos, órdenes, ganadores, reportes

## Core Requirements
- Selector de números con estados (disponible/seleccionado/apartado/vendido/pagado)
- Reserva temporal de 15 minutos
- Pago seguro via Stripe Checkout
- Confirmación automática por webhook + polling
- Verificador público de boletos por número o WhatsApp
- Panel admin completo con CRUD y exportación Excel
- Diseño mobile-first, luxury dark theme

## What's Been Implemented (2026-04-24)
### Public Pages
- [x] Homepage con hero, trust blocks, preview sorteo activo
- [x] Página de sorteo activo con detalles y contadores
- [x] Selector de números (grid, filtros, selección aleatoria, resumen)
- [x] Formulario de datos del participante
- [x] Checkout Stripe con polling de estado
- [x] Página de confirmación de pago
- [x] Verificador de boletos (por número o WhatsApp)
- [x] Ganadores
- [x] Cómo participar (pasos)
- [x] FAQ (accordion)
- [x] Términos y condiciones

### Admin Panel
- [x] Login JWT
- [x] Dashboard con estadísticas
- [x] CRUD Sorteos
- [x] Vista de órdenes con filtros
- [x] Vista de participantes con búsqueda
- [x] Gestión de ganadores
- [x] Exportación de reportes a Excel

### Backend
- [x] All public API endpoints
- [x] All admin API endpoints
- [x] Stripe Checkout integration
- [x] SendGrid email confirmation
- [x] Ticket reservation with auto-expiry
- [x] Payment webhook handling

## Test Results
- Backend: 23/23 tests passed (100%)
- Frontend: All flows tested successfully

## Prioritized Backlog
### P0 (Critical for production)
- Restrict CORS to frontend domain
- Add rate limiting on admin login
- Configure real Stripe keys
- Verify SendGrid sender domain

### P1 (Important)
- Background job for expired ticket release (cron/scheduled)
- WhatsApp notification integration
- Download purchase receipt as PDF
- Split server.py into router modules

### P2 (Nice to have)
- Real-time ticket counter via WebSocket
- Analytics dashboard with charts (recharts)
- Multi-raffle support on homepage
- Social sharing buttons
- Dark/light mode toggle
