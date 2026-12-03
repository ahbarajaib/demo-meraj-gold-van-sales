# Meraj Gold Van Sales — Full-Stack Architecture Blueprint

*Production-Grade Technical Specification: Backend, Database, Authentication, Offline Handling, Thermal Printing & Zoho Books CSV Integration*

**Version 2.1.2** — supersedes v2.1.1, v2.1.0, v2.0.0 and v1.0.0. This version adds van GPS tracking (Section 5.8), the Admin screens and Traccar Client entries for it, and the ten Meraj Gold product categories (Section 4). All technology choices in this document are final decisions (no either/or options). Items that still need confirmation are listed in [Section 13](#13-change-log-assumptions--open-items).

---

## 1. Executive Summary & System Overview

**Meraj Gold Van Sales** is a mobile-first Route-To-Market (RTM) and Van Sales Management System for FMCG food distribution in the United Arab Emirates, across the ten product categories listed in Section 4.

The platform has two user roles:

1. **Van Sales Rep (Driver / Salesperson)**: Drives an allocated van across UAE territories and, on an Android tablet, does the following:
   * issues VAT-compliant tax invoices (Cash, Card or Credit) and prints a thermal receipt on a Bluetooth printer;
   * collects payments (Cash or Card) against customers' outstanding credit balances;
   * records on-route vehicle expenses (petrol, parking, Salik, maintenance) with bill photos;
   * monitors the fleet sales leaderboard;
   * performs the end-of-shift cash handover.
2. **Admin (Operations & Finance)**: Manages products and pricing, warehouse stock and stock transfers, customers and credit balances, fleet registration, expense verification, daily cash settlement into the Central Company Vault, card reconciliation, and exports CSV files for **Zoho Books**, and watches the live map and route history of every van. Admin also handles the warehouse (there is no separate warehouse role).

### Final Technology Stack

| Layer | Final Choice | Notes |
| :--- | :--- | :--- |
| **Driver app** | React 19 + Vite **PWA** (`vite-plugin-pwa` / Workbox) on Chrome for Android | Installed to the tablet home screen; no app-store release. |
| **Offline storage (driver app)** | IndexedDB via **Dexie** | Read-only cache of catalogue, customers and van stock, plus a queue for expenses and bill photos. |
| **Thermal printing** | **Web Bluetooth + ESC/POS** (`esc-pos-encoder`) | Requires a **BLE-capable** ESC/POS printer (58 mm or 80 mm) and HTTPS. |
| **Van location tracking** | **Traccar Client** (free Android app) on each van tablet, posting to the NestJS API | Runs as its own background service, so it keeps working when the PWA is minimized. Tablets are cellular models with GPS. |
| **Admin live map** | **Leaflet + OpenStreetMap tiles**, live updates over Socket.IO | Live van markers and per-day route history. |
| **Admin dashboard** | React 19 + Vite single-page app | Desktop/tablet browser. |
| **Backend API** | **NestJS** (Node.js + TypeScript), REST + Swagger/OpenAPI | Modular structure, guards for RBAC, WebSocket gateway, BullMQ integration. |
| **Validation** | **Zod** schemas shared across API, admin and driver app | One source of truth for request/response shapes. |
| **Database** | **PostgreSQL 16** | ACID money handling, row locking, CHECK constraints, partial indexes. |
| **ORM / migrations** | **Drizzle ORM** + `drizzle-kit` | SQL-first, supports `FOR UPDATE`, CHECK constraints and partial indexes natively. |
| **Auth** | JWT in an `httpOnly` secure cookie, 14-hour expiry; shift session in PostgreSQL + Redis; passwords hashed with **argon2** | See Section 3. |
| **Cache & queues** | **Redis + BullMQ** | Shift sessions, rate limiting, idempotency keys, Zoho CSV generation jobs. |
| **Live updates** | NestJS WebSocket gateway (**Socket.IO**) | Admin dashboard and fleet leaderboard. |
| **File storage** | **Cloudflare R2** (S3-compatible SDK) | Expense bill photos. Private bucket, signed URLs for viewing. |
| **Accounting integration** | **Zoho Books CSV export only** (RFC-4180) | Four exports; no direct Zoho API integration. |
| **Hosting** | Existing **VPS** running **Docker Compose** behind **NGINX** with TLS | API, worker, PostgreSQL, Redis, NGINX. |
| **Repository layout** | **pnpm workspaces** monorepo | Shared types and schemas between API and both web apps. |

### System Architecture

```mermaid
flowchart TD
    subgraph Tablet["Android Tablet (Chrome PWA)"]
        PWA[Driver PWA - React 19]
        IDB[(IndexedDB - Dexie)]
        SW[Service Worker - Workbox]
        PRN[BLE Thermal Printer]
        TRK[Traccar Client App]
        PWA --> IDB
        PWA --> SW
        PWA -->|Web Bluetooth + ESC/POS| PRN
    end

    Admin[Admin Dashboard - React 19 SPA]

    subgraph VPS["VPS - Docker Compose"]
        NGINX[NGINX + TLS]
        API[NestJS API + Socket.IO]
        Worker[BullMQ Worker]
        PG[(PostgreSQL 16)]
        Redis[(Redis)]
    end

    R2[(Cloudflare R2 - bill photos)]
    Zoho[Zoho Books - manual CSV import]

    PWA -->|HTTPS REST| NGINX
    TRK -->|GPS positions over HTTPS| NGINX
    Admin -->|HTTPS REST + WebSocket| NGINX
    NGINX --> API
    API --> PG
    API --> Redis
    API -->|S3 API| R2
    Redis --> Worker
    Worker --> PG
    Worker -->|CSV files| Admin
    Admin -.->|download and upload| Zoho
```

---

## 2. Money Flow Rules (Single Source of Truth)

| Event | Payment method | Customer balance | Counts toward cash handover? | Zoho export |
| :--- | :--- | :--- | :--- | :--- |
| New sale | **Cash** | no change | **Yes** (cash sales) | Invoices CSV (Paid) |
| New sale | **Card** | no change | **No** (card machine; Admin reconciles against the card statement) | Invoices CSV (Paid) |
| New sale | **Credit** | **increases** by invoice total | No | Invoices CSV (Unpaid) |
| Collection on old balance | **Cash** | **decreases** | **Yes** (cash collections) | Customer Payments CSV |
| Collection on old balance | **Card** | **decreases** | **No** | Customer Payments CSV |
| Van expense | n/a (paid from cash in hand) | n/a | **Deducted** from cash in hand | Expenses CSV |

* Collections are applied to the customer's **total balance only** (not invoice-by-invoice).
* Net cash for handover = **cash sales + cash collections − expenses**.
* Card sales and card collections are recorded with the card machine reference, reported in the settlement record, and reconciled by Admin against the card statement.

---

## 3. Authentication, Shift Lifecycle & 14-Hour Auto-Logout

Sales reps start early (loading vans at the warehouse) and return in the late afternoon or evening for stock check-in and cash handover.

### 14-Hour Shift Specification

1. **Login & shift initialisation**
   * The driver signs in on the PWA and selects a van. The backend creates a `shift_sessions` row in PostgreSQL and a Redis key, then issues a JWT in an `httpOnly`, `Secure`, `SameSite` cookie.
   * JWT payload: `userId`, `vanId`, `shiftId`, `exp = issuedAt + 14 * 60 * 60`.
2. **Active shift tracking**
   * Redis key `shift:{userId}:session` stores `shift_start_timestamp` and `last_active_timestamp`.
   * The app shows a live badge: *"Shift Active · Van 2 · Auto-lock in X hrs"*.
3. **14-hour expiry & auto-lock**
   * Exactly 14 hours after shift start the token expires.
   * Because invoices require a connection, there are no offline invoice drafts. A half-built cart is held in memory/IndexedDB only as a convenience.
   * The app moves to an **End-of-Shift Lock Screen** showing:
     * total cash collected (cash sales + cash collections);
     * card sales and card collections (informational, not part of the cash handover);
     * itemised expenses with bill photos;
     * net cash to hand over;
     * count of items still waiting to sync (must be zero before handover);
     * button: *"Proceed to Cash Handover & Sign Out"*.
4. **Security & device binding**
   * Only one active shift per van. If another driver signs into a van that has an active shift, an **Admin override PIN** is required.
5. **Roles**
   * Two roles only: `admin` and `salesperson`. The role is read from the user record at login, not sent by the client.

---

## 4. Database Schema (PostgreSQL DDL)

The schema below is written in plain PostgreSQL SQL. In the codebase it is expressed in Drizzle (`packages/db`), including the CHECK constraints and partial indexes. Tables are ordered so that every foreign key points to an existing table.

### Product Categories

The Meraj Gold catalogue has exactly these ten main product categories. Every product belongs to one of them.

| # | Category | Covers |
| :--- | :--- | :--- |
| 1 | **Spices & Masalas** | Whole spices, ground powders, and blended masalas |
| 2 | **Pulses, Dals & Beans** | Lentils, split pulses, and whole grams |
| 3 | **Rice & Whole Grains** | Speciality rice and millets |
| 4 | **Flours & Milled Grains** | Grain flours, semolina, and flaked rice |
| 5 | **Nuts & Dry Fruits** | — |
| 6 | **Culinary & Healthy Seeds** | — |
| 7 | **Sweeteners** | Refined cane sugar |
| 8 | **Salts & Specialty Seasonings** | Table salt, black salt, lemon salt, and seasoning crystals |
| 9 | **Snacks & Convenience Staples** | Kerala mixture, popcorn, sago, and soya chunks |
| 10 | **Baking & Cooking Essentials** | Baking soda and coconut powder |

In the database they live in the `product_categories` table (seeded with these ten rows), and each product points to one of them through `products.category_id`.

```sql
-- =========================================================
-- Enums
-- =========================================================
CREATE TYPE user_role         AS ENUM ('admin', 'salesperson');
CREATE TYPE payment_method    AS ENUM ('Cash', 'Card', 'Credit');
CREATE TYPE collection_method AS ENUM ('Cash', 'Card');
CREATE TYPE payment_status    AS ENUM ('Paid', 'Unpaid');
CREATE TYPE expense_status    AS ENUM ('Recorded', 'Approved', 'Rejected');
CREATE TYPE settlement_status AS ENUM ('Pending_Handover', 'Confirmed');

-- =========================================================
-- 1. Users
-- =========================================================
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,            -- argon2
    full_name     VARCHAR(150) NOT NULL,
    role          user_role NOT NULL DEFAULT 'salesperson',
    phone         VARCHAR(50),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- 2. Vans
-- =========================================================
CREATE TABLE vans (
    id               SERIAL PRIMARY KEY,
    van_number       VARCHAR(50) UNIQUE NOT NULL,   -- 'Van 1', 'Van 2'
    route_name       VARCHAR(150) NOT NULL,         -- 'Deira – Karama'
    plate_number     VARCHAR(50),                   -- 'Dubai C-49120'
    assigned_rep_id  INT REFERENCES users(id) ON DELETE SET NULL,
    phone            VARCHAR(50),
    stock_factor     NUMERIC(3, 2) DEFAULT 1.0,
    cash_handed_over NUMERIC(12, 2) DEFAULT 0.00,   -- cumulative total handed to the vault
    tracker_device_id VARCHAR(100) UNIQUE,          -- Traccar Client device id of this van's tablet
    is_active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- 3. Shift Sessions (14-hour enforcement)
-- =========================================================
CREATE TABLE shift_sessions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    van_id      INT NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
    shift_start TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at  TIMESTAMP WITH TIME ZONE NOT NULL,  -- shift_start + 14 hours
    is_revoked  BOOLEAN NOT NULL DEFAULT FALSE,
    closed_at   TIMESTAMP WITH TIME ZONE,
    ip_address  VARCHAR(45),
    user_agent  TEXT
);
CREATE INDEX idx_shift_sessions_active
    ON shift_sessions(user_id, expires_at) WHERE is_revoked = FALSE;
-- One active shift per van
CREATE UNIQUE INDEX uq_shift_sessions_one_active_per_van
    ON shift_sessions(van_id) WHERE is_revoked = FALSE AND closed_at IS NULL;

-- =========================================================
-- 4. Gap-free document numbering (invoices, expenses, ...)
-- =========================================================
CREATE TABLE document_sequences (
    doc_type   VARCHAR(10) NOT NULL,                -- 'INV','EXP','COL','STL','VLT'
    doc_year   SMALLINT NOT NULL,
    last_value INT NOT NULL DEFAULT 0,
    PRIMARY KEY (doc_type, doc_year)
);
-- The API takes the row with SELECT ... FOR UPDATE inside the same transaction
-- that inserts the document, so a rollback never leaves a gap.

-- =========================================================
-- 5. Customers
-- =========================================================
CREATE TABLE customers (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,
    company_name    VARCHAR(200),
    area            VARCHAR(100) NOT NULL,
    customer_type   VARCHAR(50) NOT NULL,           -- Supermarket, Grocery, Caterer, Restaurant
    phone           VARCHAR(50) NOT NULL,
    trn             VARCHAR(50) DEFAULT '—',        -- UAE Tax Registration Number (15 digits)
    vat_status      VARCHAR(20) DEFAULT 'Registered',
    balance         NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (balance >= 0), -- outstanding credit
    credit_terms    VARCHAR(50) DEFAULT 'Cash',     -- Cash, 15 days, 30 days, 45 days
    assigned_van_id INT REFERENCES vans(id) ON DELETE SET NULL,
    address         TEXT NOT NULL,
    gps_lat         NUMERIC(9, 6),
    gps_lng         NUMERIC(9, 6),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- 5a. Product Categories (the ten Meraj Gold categories)
-- =========================================================
CREATE TABLE product_categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    sort_order  SMALLINT UNIQUE NOT NULL
);
INSERT INTO product_categories (name, description, sort_order) VALUES
    ('Spices & Masalas',              'Whole spices, ground powders, and blended masalas', 1),
    ('Pulses, Dals & Beans',          'Lentils, split pulses, and whole grams', 2),
    ('Rice & Whole Grains',           'Speciality rice and millets', 3),
    ('Flours & Milled Grains',        'Grain flours, semolina, and flaked rice', 4),
    ('Nuts & Dry Fruits',             NULL, 5),
    ('Culinary & Healthy Seeds',      NULL, 6),
    ('Sweeteners',                    'Refined cane sugar', 7),
    ('Salts & Specialty Seasonings',  'Table salt, black salt, lemon salt, and seasoning crystals', 8),
    ('Snacks & Convenience Staples',  'Kerala mixture, popcorn, sago, and soya chunks', 9),
    ('Baking & Cooking Essentials',   'Baking soda and coconut powder', 10);

-- =========================================================
-- 6. Products
-- =========================================================
CREATE TABLE products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    brand       VARCHAR(100) NOT NULL DEFAULT 'Meraj Gold',
    category_id INT NOT NULL REFERENCES product_categories(id),
    sku_prefix  VARCHAR(50) NOT NULL,
    image_url   TEXT,
    description TEXT,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_products_category ON products(category_id);

-- =========================================================
-- 7. Product Variants
-- =========================================================
CREATE TABLE product_variants (
    id              SERIAL PRIMARY KEY,
    product_id      INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    size            VARCHAR(50) NOT NULL,           -- 100g, 250g, 1kg, 5kg
    price           NUMERIC(10, 2) NOT NULL,        -- selling price, AED
    cost            NUMERIC(10, 2) NOT NULL,        -- unit cost, AED
    warehouse_stock INT NOT NULL DEFAULT 0 CHECK (warehouse_stock >= 0),
    barcode         VARCHAR(100) UNIQUE NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE
);

-- =========================================================
-- 8. Van Inventory (physical stock in each van)
-- =========================================================
CREATE TABLE van_inventory (
    id         SERIAL PRIMARY KEY,
    van_id     INT NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
    variant_id INT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity   INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (van_id, variant_id)
);

-- =========================================================
-- 9. Van Settlements (end-of-shift handover)  [cash only]
-- =========================================================
CREATE TABLE van_settlements (
    id                      SERIAL PRIMARY KEY,
    settlement_ref          VARCHAR(50) UNIQUE NOT NULL,   -- 'STL-2026-0042'
    van_id                  INT NOT NULL REFERENCES vans(id),
    salesperson_id          INT NOT NULL REFERENCES users(id),
    -- cash that physically changes hands
    cash_sales              NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    cash_collections        NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    gross_cash_collected    NUMERIC(12, 2) NOT NULL,       -- cash_sales + cash_collections
    total_expenses_deducted NUMERIC(12, 2) NOT NULL,
    net_cash_deposited      NUMERIC(12, 2) NOT NULL,
    -- card amounts: reported for Admin reconciliation, NOT part of the handover
    card_sales_total        NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    card_collections_total  NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    settled_date            DATE NOT NULL DEFAULT CURRENT_DATE,
    settled_time            TIME NOT NULL DEFAULT CURRENT_TIME,
    confirmed_by_id         INT NOT NULL REFERENCES users(id),
    vault_deposit_ref       VARCHAR(100) NOT NULL,
    status                  settlement_status NOT NULL DEFAULT 'Confirmed',
    created_at              TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_gross CHECK (gross_cash_collected = cash_sales + cash_collections),
    CONSTRAINT chk_net   CHECK (net_cash_deposited = gross_cash_collected - total_expenses_deducted)
);

-- =========================================================
-- 10. Orders (sales invoices)
-- =========================================================
CREATE TABLE orders (
    id              SERIAL PRIMARY KEY,
    invoice_number  VARCHAR(50) UNIQUE NOT NULL,           -- 'INV-2026-0014'
    customer_id     INT NOT NULL REFERENCES customers(id),
    van_id          INT NOT NULL REFERENCES vans(id),
    salesperson_id  INT NOT NULL REFERENCES users(id),
    shift_id        UUID REFERENCES shift_sessions(id),
    settlement_id   INT REFERENCES van_settlements(id),    -- NULL until settled
    order_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    order_time      TIME NOT NULL DEFAULT CURRENT_TIME,
    payment_method  payment_method NOT NULL DEFAULT 'Cash',
    payment_status  payment_status NOT NULL DEFAULT 'Paid',
    card_reference  VARCHAR(100),                          -- card machine reference / approval code
    discount_pct    NUMERIC(4, 2) DEFAULT 0.00,
    subtotal        NUMERIC(12, 2) NOT NULL,
    vat_rate        NUMERIC(4, 2) NOT NULL DEFAULT 5.00,
    vat_amount      NUMERIC(12, 2) NOT NULL,
    total_amount    NUMERIC(12, 2) NOT NULL,
    printed_count   INT DEFAULT 0,
    notes           TEXT,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_credit_is_unpaid CHECK ((payment_method = 'Credit') = (payment_status = 'Unpaid')),
    CONSTRAINT chk_card_reference   CHECK (payment_method <> 'Card' OR card_reference IS NOT NULL)
);
CREATE INDEX idx_orders_unsettled ON orders(van_id) WHERE settlement_id IS NULL;
CREATE INDEX idx_orders_customer  ON orders(customer_id, order_date);

-- =========================================================
-- 11. Order Items
-- =========================================================
CREATE TABLE order_items (
    id            SERIAL PRIMARY KEY,
    order_id      INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    variant_id    INT NOT NULL REFERENCES product_variants(id),
    quantity      INT NOT NULL CHECK (quantity > 0),
    unit_price    NUMERIC(10, 2) NOT NULL,
    line_subtotal NUMERIC(12, 2) NOT NULL,
    line_vat      NUMERIC(12, 2) NOT NULL,
    line_total    NUMERIC(12, 2) NOT NULL
);

-- =========================================================
-- 12. Customer Payments (collections on old credit balances)  [NEW]
-- =========================================================
CREATE TABLE customer_payments (
    id             SERIAL PRIMARY KEY,
    payment_ref    VARCHAR(50) UNIQUE NOT NULL,            -- 'COL-2026-0007'
    customer_id    INT NOT NULL REFERENCES customers(id),
    van_id         INT NOT NULL REFERENCES vans(id),
    salesperson_id INT NOT NULL REFERENCES users(id),
    shift_id       UUID REFERENCES shift_sessions(id),
    settlement_id  INT REFERENCES van_settlements(id),     -- NULL until settled
    method         collection_method NOT NULL,             -- 'Cash' | 'Card'
    amount         NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    card_reference VARCHAR(100),
    notes          TEXT,
    payment_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_time   TIME NOT NULL DEFAULT CURRENT_TIME,
    created_at     TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_collection_card_reference CHECK (method <> 'Card' OR card_reference IS NOT NULL)
);
CREATE INDEX idx_customer_payments_unsettled ON customer_payments(van_id) WHERE settlement_id IS NULL;
CREATE INDEX idx_customer_payments_customer  ON customer_payments(customer_id, payment_date);

-- =========================================================
-- 13. Van Expenses (fuel, parking, Salik, maintenance)
-- =========================================================
CREATE TABLE van_expenses (
    id                SERIAL PRIMARY KEY,
    expense_ref       VARCHAR(50) UNIQUE NOT NULL,         -- 'EXP-2026-0081'
    van_id            INT NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
    salesperson_id    INT NOT NULL REFERENCES users(id),
    shift_id          UUID REFERENCES shift_sessions(id),
    settlement_id     INT REFERENCES van_settlements(id),  -- NULL until settled
    category          VARCHAR(100) NOT NULL,               -- Fuel / Petrol, Parking, Salik, Maintenance
    amount            NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    notes             TEXT NOT NULL,
    receipt_image_url TEXT,                                -- Cloudflare R2 object key / URL
    expense_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    expense_time      TIME NOT NULL DEFAULT CURRENT_TIME,
    status            expense_status NOT NULL DEFAULT 'Recorded',
    verified_by_id    INT REFERENCES users(id),
    verified_at       TIMESTAMP WITH TIME ZONE,
    created_at        TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_van_expenses_unsettled ON van_expenses(van_id) WHERE settlement_id IS NULL;

-- =========================================================
-- 14. Central Company Vault Ledger
-- =========================================================
CREATE TABLE vault_ledger (
    id               SERIAL PRIMARY KEY,
    transaction_ref  VARCHAR(50) UNIQUE NOT NULL,
    source_type      VARCHAR(50) NOT NULL,                 -- 'Van_Cash_Settlement', 'Adjustment'
    source_id        INT,                                  -- van_settlements(id)
    amount           NUMERIC(12, 2) NOT NULL,
    balance_after    NUMERIC(14, 2) NOT NULL,
    performed_by_id  INT NOT NULL REFERENCES users(id),
    notes            TEXT,
    created_at       TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- 15. Audit Logs (immutable)
-- =========================================================
CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    user_id     INT REFERENCES users(id),
    action      VARCHAR(100) NOT NULL,                     -- 'CREATE_ORDER', 'COLLECT_PAYMENT', 'APPROVE_EXPENSE'
    entity_name VARCHAR(100) NOT NULL,                     -- 'Order', 'CustomerPayment', 'VanExpense', 'Settlement'
    entity_id   VARCHAR(100) NOT NULL,
    details     JSONB,
    ip_address  VARCHAR(45),
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- 16. Van Locations (GPS positions from the tablet tracker)  [NEW in v2.1.0]
-- =========================================================
CREATE TABLE van_locations (
    id          BIGSERIAL PRIMARY KEY,
    van_id      INT NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
    lat         NUMERIC(9, 6) NOT NULL,
    lng         NUMERIC(9, 6) NOT NULL,
    speed_kmh   NUMERIC(6, 2),
    bearing     NUMERIC(5, 2),
    accuracy_m  NUMERIC(7, 2),
    battery_pct SMALLINT,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,          -- device timestamp
    received_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (van_id, recorded_at)                            -- makes buffered replays safe
);
CREATE INDEX idx_van_locations_van_time ON van_locations(van_id, recorded_at DESC);
```

### Schema notes

* **Money** is always `NUMERIC`, never floating point. Currency is AED.
* **Row locking**: Drizzle's `.for('update')` is used on `van_inventory`, `customers`, `vans` and `document_sequences` rows inside transactions.
* **Vault serialisation**: `vault_ledger.balance_after` depends on the previous balance, so settlement takes `pg_advisory_xact_lock` on the vault before inserting.
* **Audit immutability**: besides `REVOKE UPDATE, DELETE ON audit_logs FROM PUBLIC`, a `BEFORE UPDATE OR DELETE` trigger raises an exception so even the application role cannot change rows.
* **Unsettled records** are those with `settlement_id IS NULL`. Settlement stamps its id on every order, collection and expense it covers.
* **Location history** in `van_locations` is kept for 30 days. A nightly BullMQ job deletes older rows. At one position every 30 seconds this is about 1,700 rows per van per day, so plain PostgreSQL columns are enough (no PostGIS).

---

## 5. Backend API Endpoints (REST, NestJS)

All endpoints are under `/api/v1`. Write endpoints require an `Idempotency-Key` header (a UUID generated by the client). The key is stored in Redis for 24 hours, so a retry after a connection drop returns the original result instead of creating a duplicate.

### 5.1 Authentication & Shift Operations

* `POST /auth/login`
  * **Payload**: `{ email, password, vanId }` (the role comes from the user record).
  * **Behaviour**: validates credentials. For a salesperson it starts a 14-hour shift session (Section 3) and returns the JWT in an `httpOnly` secure cookie. If the van already has an active shift, an Admin override PIN is required.
* `POST /auth/logout` — revokes the JWT and closes the shift session.
* `GET /auth/shift-status` — returns `{ shiftId, shiftStart, expiresAt, remainingMinutes, isExpired }`.

### 5.2 Field Van Sales & Invoicing (online only)

* `GET /sales/catalog` — the ten product categories with their products and variants and prices, so the driver app can group the catalogue by category (used to fill the offline read-only cache).
* `GET /sales/customers` — the van's customers with balances and credit terms (cache).
* `GET /sales/van-stock` — live quantity of each variant in the authenticated van (cache).
* `POST /sales/orders`
  * **Payload**: `{ customerId, paymentMethod: 'Cash' | 'Card' | 'Credit', cardReference?, discountPct, notes, items: [[variantId, qty]] }`
  * **DB transaction**:
    1. Verify the shift is active and belongs to this van.
    2. Lock the `van_inventory` rows (`FOR UPDATE`) and verify sufficient stock.
    3. Take the next `INV-YYYY-XXXX` number from `document_sequences` (gap-free).
    4. Insert `orders` (computing 5% UAE VAT) and `order_items`. `cardReference` is mandatory when the method is `Card`.
    5. Decrement `van_inventory` atomically.
    6. If the method is `Credit`, increase `customers.balance` by the invoice total. Cash and Card orders are `Paid`; Credit orders are `Unpaid`.
    7. Insert an `audit_logs` row.
    8. Commit, then emit a WebSocket event to the Admin dashboard and Fleet Leaderboard.
* `GET /sales/orders/{id}/receipt` — returns the structured receipt data (seller TRN, buyer TRN, lines, VAT 5%, total, payment method, card reference). The PWA turns it into ESC/POS commands and prints it. Each print increments `printed_count`; reprints are marked as copies.

### 5.3 Customer Credit Collections (online only)

* `POST /collections`
  * **Payload**: `{ customerId, method: 'Cash' | 'Card', amount, cardReference?, notes }`
  * **DB transaction**:
    1. Lock the customer row (`FOR UPDATE`).
    2. Reject if `amount` exceeds the outstanding balance.
    3. Take the next `COL-YYYY-XXXX` number and insert `customer_payments`. `cardReference` is mandatory for `Card`.
    4. Decrease `customers.balance` by `amount`.
    5. Insert an `audit_logs` row and emit a WebSocket event.
* `GET /collections` — filters: `?vanId=2&date=2026-11-30&method=Card`.

### 5.4 Van Expenses & Receipt Image Upload (can be queued offline)

* `POST /expenses` (multipart form data)
  * `category`: string (`Fuel / Petrol`, `Parking`, `Salik`, `Maintenance`)
  * `amount`: numeric (e.g. `120.00`)
  * `notes`: string
  * `receipt`: image file (JPEG / PNG / WebP)
  * `occurredAt`: ISO timestamp of when the driver recorded it (needed when the request is replayed after being offline)
  * **Behaviour**: uploads the receipt to Cloudflare R2, stores the record in `van_expenses`, and deducts the amount from the van's cash in hand.
* `GET /expenses` — filters: `?vanId=2&date=2026-11-30&status=Recorded`.
* `PATCH /expenses/{id}/verify` — Admin approves or rejects after checking the bill photo.

### 5.5 Treasury, Settlement & Reconciliation (Admin)

* `GET /treasury/summary`
  * `mainVaultBalance`: current cleared vault balance.
  * `totalFloatingCash`: net cash in hand across all vans (unsettled cash sales + cash collections − expenses).
  * `totalFleetSalesToday`: cash + card + credit sales.
  * `cardSalesToday` and `cardCollectionsToday`: for card-statement reconciliation.
  * `totalFleetExpensesToday`: fuel, parking and other disbursements.
* `POST /treasury/settle-van`
  * **Payload**: `{ vanId, confirmedCashReceived }`
  * **DB transaction**:
    1. Lock the van row (`FOR UPDATE`) and the vault (advisory lock).
    2. Select the van's unsettled records (`settlement_id IS NULL`): cash orders, cash collections, and expenses that are `Recorded` or `Approved`.
    3. Calculate `net = cash_sales + cash_collections − expenses` and verify `confirmedCashReceived` equals it.
    4. Insert `van_settlements`, including the card totals for information.
    5. Stamp `settlement_id` on every covered order, collection and expense, and mark `Recorded` expenses `Approved`.
    6. Increase `vans.cash_handed_over` and credit `vault_ledger` with the net amount.
    7. Insert an `audit_logs` row.

### 5.6 Zoho Books CSV Export Endpoints (Admin)

Each endpoint queues a BullMQ job and streams back an RFC-4180 CSV.

* `GET /integrations/zoho/invoices.csv?date=2026-11-30`
* `GET /integrations/zoho/expenses.csv?date=2026-11-30`
* `GET /integrations/zoho/customer-payments.csv?date=2026-11-30` *(new)*
* `GET /integrations/zoho/eod-summary.csv?date=2026-11-30`

### 5.7 Admin Management Endpoints

The blueprint v1.0.0 only listed the field and treasury endpoints. To support the Admin screens (products, customers, vans, stock transfer, reports, audit log) the API also exposes standard resource endpoints, all restricted to the `admin` role:

| Resource | Endpoints |
| :--- | :--- |
| Products & variants | `GET/POST /products`, `GET/PATCH/DELETE /products/{id}`, `POST/PATCH /products/{id}/variants` |
| Product categories | `GET /product-categories` (read-only; the ten categories are fixed). Admin picks one of them when creating or editing a product. |
| Customers | `GET/POST /customers`, `GET/PATCH /customers/{id}` |
| Vans & fleet registration | `GET/POST /vans`, `GET/PATCH /vans/{id}` |
| Users | `GET/POST /users`, `PATCH /users/{id}` |
| Stock transfer (warehouse → van) | `POST /stock/transfers` (locks `product_variants` and `van_inventory` in one transaction) |
| Reports | `GET /reports/sales`, `GET /reports/stock`, `GET /reports/credit-balances` |
| Audit log | `GET /audit-logs` (read-only) |

### 5.8 Van Location Tracking (Admin map)

A browser cannot read GPS once a page is minimized, so tracking runs in a separate free Android app, **Traccar Client**, installed on each van tablet next to the PWA.

**Decisions**: the tablets are cellular models with GPS; positions are stored **all the time the tablet is on** (not only during shifts); history is kept for **30 days**.

**Traccar Client entries (per tablet)**

Enter these in the Traccar Client app on each van tablet. The starting values are to be tuned in the Van 2 pilot.

| Traccar Client field | Value to enter | Why |
| :--- | :--- | :--- |
| **Device identifier** | The van's tracker ID, e.g. `van-2`. It must be exactly the value saved in **Tracker device ID** on that van in the Admin app. | The API uses it to know which van a position belongs to. |
| **Server URL** | `https://<api-host>/api/v1/tracking/positions?token=<TRACKER_TOKEN>` | Must be a full URL, not just a host name. HTTPS on the normal port, so no `:5055` (that port is for a Traccar server, which is not used here). |
| **Location accuracy** | **Highest** | GPS stays on, which time-based tracking needs. The tablet sits on the van charger. |
| **Interval** | `30` seconds | Used because accuracy is Highest. |
| **Distance** | `0` | Time-based tracking while moving. |
| **Angle** | `30` degrees | Extra points on turns, so routes follow corners. |
| **Stationary heartbeat** | `120` seconds (confirm the unit in the app) | Must be shorter than the Admin app's 5-minute no-signal limit, otherwise a parked van looks offline. |
| **Offline buffering** | On | Positions are kept on the tablet without signal and uploaded later. |
| **Wake lock** | On | Keeps the tablet from sleeping while the van moves. |
| **Stop detection** | On | Uses the heartbeat when the van is parked, which saves data and rows. |
| **Use system location** | Off (default) | |
| **Password** | Set one, kept by Admin | Protects the settings screen so drivers cannot change the entries. |

`<api-host>` is your API domain. `<TRACKER_TOKEN>` is the shared secret stored in the API's environment file (`TRACKER_TOKEN`); it is the same for every van and is never typed into the Admin app.

**Android settings on each tablet**

* Location permission for Traccar Client: **Allow all the time**.
* Battery usage for Traccar Client: **Unrestricted**, with notifications allowed.
* Turn tracking on in the app, then reboot the tablet once and confirm it resumes by itself.
* Keep the tablet on the van charger.

**Check that it works**

1. In the Admin app, open the van and save its Tracker device ID (e.g. `van-2`).
2. On the tablet, turn tracking on and walk or drive a short distance.
3. Open **Live Map** in the Admin app. The van's marker should appear and move within about a minute.
4. Test the endpoint without a tablet by opening this address in a browser, with a current Unix time in `timestamp`: `https://<api-host>/api/v1/tracking/positions?token=<TRACKER_TOKEN>&id=van-2&lat=25.2048&lon=55.2708&timestamp=<unix-seconds>`. A marker should appear in Dubai.

**Endpoints**

* `GET | POST /tracking/positions` — called by the tracker app, not by users.
  * Accepts OsmAnd-style parameters in a GET query or a form-encoded POST, and the older JSON body: `id`, `lat`, `lon`, `timestamp` (Unix seconds or milliseconds), `speed` (knots, converted to km/h), `bearing`, `accuracy`, `altitude`, `batt`.
  * The shared token is required, either as the `token` query parameter or as the last path segment (`/tracking/positions/<TRACKER_TOKEN>`), in case the app does not keep a query string in the Server URL. An unregistered `id` is rejected, timestamps more than 5 minutes in the future are rejected, and a duplicate `(van_id, recorded_at)` is ignored so buffered replays are safe.
  * Returns HTTP 200 on success (the tracker treats any 2xx as success).
* `GET /tracking/vans/live` (Admin) — the latest position of every van with `secondsSinceLastPosition`.
* `GET /tracking/vans/{id}/history?date=2026-11-30` (Admin) — ordered positions for that day, using Gulf Standard Time (UTC+4) day boundaries.
* WebSocket event `van.position` is pushed to the Admin map each time a position is stored.

**What to add to the Admin app**

1. **Vans form (Fleet)**: a new **Tracker device ID** field (unique, e.g. `van-2`). It must match the Device identifier typed into that van's Traccar Client. This is the only per-van setting Admin enters.
2. **Menu**: two new entries, **Live Map** and **Route History**. The van detail page also gets a **View today's route** button that opens Route History for that van and day.
3. **Live Map page** (Leaflet + OpenStreetMap, attribution shown)
   * Loads `GET /tracking/vans/live` once, then updates markers from the `van.position` WebSocket event.
   * One marker per van, coloured moving, stopped or no-signal (no position for 5 minutes). Clicking it shows van number, driver, last-seen time, speed and tablet battery.
   * A side list of vans with the same status and last-seen time.
4. **Route History page**
   * A van picker and a date picker (Gulf Standard Time day). It calls `GET /tracking/vans/{id}/history?date=...`.
   * Draws the day's path as a line from the first to the last position, with a green start marker and a red end marker. Where two points are more than 5 minutes apart, the line is dashed or broken instead of drawn straight across (no signal or tracker off).
   * A summary computed in the browser from the returned points: first and last position time, distance driven in km, time moving, and a list of stops (speed near zero for 5 minutes or more) with start time and duration. Clicking a stop centres the map on it.
   * Clicking any point on the line shows its time, speed and accuracy.

OpenStreetMap's free tile servers are meant for light use, so the tile provider must be changed if usage grows.

**Known risks**: Android can stop background apps, and Traccar Client is being rewritten, with recent versions changing the protocol. The endpoint therefore accepts all three request formats, the no-signal indicator exposes a stopped tracker, and the tracker version on the tablets is fixed after pilot testing.

---

## 6. Offline Behaviour (PWA)

Van routes pass through poor reception (basement loading bays, remote highway sections). **Invoices and collections require a connection**; the offline support is deliberately small.

| Capability | Offline? | Mechanism |
| :--- | :--- | :--- |
| App shell (UI) | Yes | Workbox precache via `vite-plugin-pwa` |
| Browse catalogue, customers, balances, van stock | Yes, **read-only** | Cached in IndexedDB (Dexie) at shift start and refreshed periodically; the UI shows a "last synced hh:mm" label |
| Create invoice | **No** | Button disabled with a "No connection" state |
| Record a collection | **No** | Same as invoices |
| Log an expense with bill photo | **Yes** | Saved with the photo to the local queue and uploaded on reconnect |
| Van location | **Yes** | Buffered by the Traccar Client app and uploaded on reconnect (separate from the PWA) |

### Expense queue

1. The expense, its photo blob and a client-generated UUID (used as the `Idempotency-Key`) are stored in a Dexie table `pending_expenses`.
2. On reconnect the queue is replayed in order, through Background Sync where Chrome supports it and through the `online` event otherwise.
3. The app shows the number of waiting items. The **End-of-Shift Lock Screen** and the cash handover are blocked until the queue is empty, so the handover figure is complete.

---

## 7. Thermal Receipt Printing

* **Technique**: the PWA converts receipt data into ESC/POS bytes (`esc-pos-encoder`) and writes them to the printer through the Web Bluetooth GATT API, in chunks that fit the printer's write size.
* **Receipt content**: Meraj Gold branding, seller TRN, buyer name and TRN (if registered), invoice number and date, line items, subtotal, 5% VAT, total in AED, payment method (and card reference for Card), and a "COPY" marker on reprints. English only.
* **Constraints**:
  * Chrome on Android only; the app must be served over HTTPS.
  * The first connection to a printer must be started by a user action (Web Bluetooth rule).
  * The printer must be **Bluetooth Low Energy (BLE)** and ESC/POS compatible. Many portable printers use classic Bluetooth only and **cannot** be reached from a browser, so confirm BLE support (and test with a sample unit) **before buying**.

---

## 8. Zoho Books CSV Integration Specifications

Admin downloads the files and imports them into Zoho Books. Each file is generated by a BullMQ job and follows RFC-4180.

### 8.1 Invoices CSV

| Zoho Column Name | Data Type | Source Field | Example Value |
| :--- | :--- | :--- | :--- |
| **Invoice Date** | Date (YYYY-MM-DD) | `orders.order_date` | `2026-11-30` |
| **Invoice Number** | String | `orders.invoice_number` | `INV-2026-0014` |
| **Customer Name** | String | `customers.name` | `Al Noor Supermarket` |
| **Due Date** | Date (YYYY-MM-DD) | Credit-term offset, or same day for Cash/Card | `2026-12-30` |
| **Item Name** | String | `products.name` + `product_variants.size` | `Basmati Rice (10kg)` |
| **Item SKU** | String | `product_variants.barcode` | `6291001020` |
| **Quantity** | Integer | `order_items.quantity` | `8` |
| **Item Price** | Numeric | `order_items.unit_price` | `84.00` |
| **Discount %** | Numeric | `orders.discount_pct` | `0.00` |
| **Tax Name** | String | Fixed | `VAT 5%` |
| **Tax %** | Numeric | Fixed | `5.00` |
| **Item Total** | Numeric | `order_items.line_total` (with tax) | `705.60` |
| **Payment Mode** | String | `orders.payment_method` | `Cash`, `Card` or `Credit` |
| **Invoice Status** | String | `orders.payment_status` | `Paid` or `Unpaid` |

### 8.2 Expenses CSV

| Zoho Column Name | Field Mapping | Logic / Rule |
| :--- | :--- | :--- |
| **Expense Date** | `van_expenses.expense_date` | `2026-11-30` |
| **Expense Account** | Category mapping | `Fuel / Petrol` → `Automobile Expense`; `Parking` and `Salik` → `Travel & Tolls`; `Maintenance` → `Repairs & Maintenance` |
| **Paid Through** | Van petty cash account | `Petty Cash - {van_number} ({driver full_name})`, built from data |
| **Amount** | `van_expenses.amount` | `120.00` |
| **Tax Name** | Fixed | `VAT 5%` |
| **Vendor Name** | Parsed from notes | `ENOC Service Station` |
| **Reference#** | `van_expenses.expense_ref` | `EXP-2026-0081` |
| **Notes** | Description + driver | `Special 95 Full tank · Van 2 (driver name)` |

### 8.3 Customer Payments CSV *(new)*

Because collections are applied to the customer's total balance (not to specific invoices), they import into Zoho as **unapplied customer payments**; Finance then applies them to invoices inside Zoho. The column names below are the intended mapping and **must be checked against Zoho Books' current payment import template** before the first import.

| Zoho Column Name | Field Mapping | Logic / Rule |
| :--- | :--- | :--- |
| **Payment Date** | `customer_payments.payment_date` | `2026-11-30` |
| **Payment Number** | `customer_payments.payment_ref` | `COL-2026-0007` |
| **Customer Name** | `customers.name` | `Al Noor Supermarket` |
| **Amount** | `customer_payments.amount` | `1500.00` |
| **Payment Mode** | `customer_payments.method` | `Cash` or `Card` |
| **Deposit To** | Account mapping | Van petty-cash account for Cash; card clearing account for Card (accounts to be confirmed with Finance) |
| **Reference#** | `card_reference` for Card | Card machine reference |
| **Notes** | Van and driver | `Van 2 (driver name)` |

### 8.4 End-of-Day Summary CSV

A consolidated daily journal for the General Ledger, built from the day's settlements:

* cash sales, card sales and credit sales (each with VAT split);
* cash collections and card collections;
* expenses by Zoho account;
* net cash deposited to the vault.

---

## 9. Security, Auditing & Compliance

1. **Role-Based Access Control (RBAC)**
   * Salespersons can read and modify data **only for their assigned van** and active shift.
   * Admin has read/write access across all vans, the vault, reports and exports.
2. **Authentication hardening**
   * argon2 password hashing; `httpOnly`, `Secure` cookies; rate limiting on login through Redis; Admin override PIN stored hashed.
3. **Immutable financial audit log**
   * Every invoice, collection, expense, settlement and stock transfer inserts an `audit_logs` row. Rows cannot be updated or deleted (privilege revoke plus trigger).
4. **UAE FTA tax compliance**
   * Invoices carry sequential, gap-free numbers (`INV-YYYY-XXXX`), allocated inside the order transaction (Section 4). Receipts show seller TRN, buyer TRN (if registered), the gross amount, 5% VAT and the total in AED.
5. **Files**
   * The R2 bucket is private; bill photos are served through short-lived signed URLs. Uploads are limited by type and size (for example JPEG/PNG/WebP, 10 MB).
6. **Transport**
   * HTTPS everywhere (NGINX TLS), which Web Bluetooth and the PWA also require.
7. **Location tracking**
   * The tracker endpoint requires a shared token and a registered device id, and is rate limited. Positions are kept for 30 days only.
   * Tracking runs whenever the tablet is on, including outside shifts. Drivers must be told in writing, and the exact UAE requirements for employee location tracking should be checked with the client.

---

## 10. Deployment (VPS, Docker Compose, NGINX)

| Service | Image / Role | Notes |
| :--- | :--- | :--- |
| `nginx` | Reverse proxy + TLS | Serves the two static front-ends, proxies `/api` and the WebSocket upgrade to `api`, raises `client_max_body_size` for bill photos. |
| `api` | NestJS API + Socket.IO | Stateless; runs Drizzle migrations at deploy time. |
| `worker` | Same codebase, BullMQ worker | Generates Zoho CSV exports and runs the nightly location-history cleanup (30-day retention). |
| `postgres` | PostgreSQL 16 | Persistent volume. |
| `redis` | Redis | Shift sessions, rate limits, idempotency keys, BullMQ. |

The two front-ends (driver PWA and Admin SPA) are built by Vite into static files served by NGINX. Cloudflare R2 stays external.

---

## 11. Repository Layout (pnpm workspaces)

```
meraj-van-sales/
├── apps/
│   ├── api/        # NestJS API + BullMQ worker entry
│   ├── driver/     # React 19 + Vite PWA
│   └── admin/      # React 19 + Vite SPA
├── packages/
│   ├── db/         # Drizzle schema + migrations
│   └── shared/     # Zod schemas, TypeScript types, constants
├── docker-compose.yml
└── pnpm-workspace.yaml
```

---

## 12. Migration Roadmap from Prototype to Full-Stack

| Phase | Duration | Scope | Deliverables |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Week 1–2 | Database, API & auth | Monorepo, Drizzle schema and migrations, NestJS boilerplate, JWT auth with the 14-hour shift, Docker Compose on the VPS. |
| **Phase 2** | Week 3–4 | Core van sales | Stock management, customer master, gap-free invoicing (Cash/Card/Credit), receipt endpoint, BLE thermal printing from the PWA. |
| **Phase 3** | Week 5 | Expenses & cloud media | R2 bill-photo upload, expense management and verification UI, offline expense queue. |
| **Phase 4** | Week 6 | Collections, settlement, treasury & tracking | `customer_payments`, cash-only settlement, card totals, vault accounting, fleet leaderboard, tracker endpoint, live van map and route history. |
| **Phase 5** | Week 7 | Zoho CSV & pilot | Four Zoho CSV exports validated against import templates, PWA offline cache hardening, pilot field test in Van 2. |

---

## 13. Change Log, Assumptions & Open Items

### Changes from v1.0.0

| Area | v1.0.0 | v2.0.0 |
| :--- | :--- | :--- |
| Driver app | React Native (Expo) or PWA | **PWA** (final) |
| Backend | NestJS, Fastify or FastAPI | **NestJS** (final) |
| ORM | Prisma or Drizzle | **Drizzle** (final) |
| File storage | S3 or R2 | **Cloudflare R2** (final) |
| Hosting | Not specified | **Existing VPS, Docker Compose + NGINX** |
| Roles | `admin`, `salesperson`, `warehouse_manager` | `admin`, `salesperson` only |
| Payment methods | `Cash`, `Credit` | `Cash`, `Card`, `Credit` |
| Credit collections | Not covered | New `customer_payments` table and `/collections` endpoints |
| Settlement | Gross cash minus expenses | Cash sales + cash collections − expenses; card amounts reported separately |
| Offline | Full offline-first sync (WatermelonDB, mutation queue) | Online-only invoicing; read-only cache plus queued expenses/photos |
| PDF invoice | A4/thermal PDF endpoint | **Removed**; thermal receipt printed directly (ESC/POS) |
| Zoho | 3 CSV exports | **4** CSV exports (adds Customer Payments) |
| Naming fixes | `order_lines`, hard-coded "Admin Fatima" and "Rashid Khan", `role` in login payload | `order_items`; names come from data; role read from the user record |
| Product categories | Free-text `products.category` column | Ten fixed categories in a `product_categories` table; `products.category_id` references it (v2.1.2) |
| Van location | Not covered | Traccar Client on each tablet, `van_locations` table, live map and route history (v2.1.0); Admin screens and exact Traccar Client entries specified (v2.1.1) |

### Design details I added to make the decisions work (please confirm)

1. **Collections cannot exceed the outstanding balance**, enforced by the API and by `CHECK (balance >= 0)`.
2. **Card reference is mandatory** for Card sales and Card collections (CHECK constraints).
3. **Rejected expenses are not deducted** from the handover; only `Recorded` and `Approved` expenses are.
4. **Handover is blocked while offline items are still waiting to sync.**
5. **Gap-free invoice numbering** uses a `document_sequences` table allocated inside the order transaction.
6. **`shift_id` and `settlement_id`** columns on orders, collections and expenses, used to compute what a settlement covers.
7. **Admin management endpoints** (Section 5.7) were added to match the prototype screens.
8. **Zod shared validation and the pnpm monorepo** (not in v1.0.0).
9. **Product categories as a lookup table** seeded with the ten categories (instead of free text), with each product in exactly one category and the category list read-only in the API.
10. **Tracker endpoint security and de-duplication**: a shared token in the tracker's server URL, rejection of unregistered device ids, and duplicate positions ignored on `(van_id, recorded_at)`.

### Open items still to decide

* **Expired shift and queued items**: after 14 hours the JWT expires, but queued expenses may still need to upload. A short-lived, handover-only token (or a grace window) is needed.
* **Returns, cancellations and credit notes** are not covered by the blueprint; the FTA expects credit notes for returned goods.
* **Card reconciliation** is currently manual (Admin compares totals with the card statement). Decide whether the app should track a "reconciled" status.
* **Zoho customer payment import columns** need to be verified against Zoho's current template, and the Deposit To accounts confirmed with Finance.
* **Printer model**: choose and test a BLE-capable ESC/POS printer before purchase.
* **Operations**: CI/CD, monitoring and backups are not yet decided. Nightly PostgreSQL dumps to R2 are recommended.
* **Domains and TLS**: hostnames for the driver app, admin app and API.
* **Tracker reliability**: confirm in the Van 2 pilot that Traccar Client keeps reporting while the tablet is minimized, stationary and the screen is off, then fix the app version.
* **Tracker URL format**: confirm in the Van 2 pilot that Traccar Client sends its parameters correctly when the Server URL already contains `?token=...`; if not, use the path form of the token.
* **Tracking notice**: all-the-time tracking (including off-shift) needs a written driver notice and a check of the UAE rules.
* **Map tiles**: OpenStreetMap's free tiles are for light use; choose a different tile provider if usage grows.

---

*Document Version: 2.1.2 — Meraj Gold IT & Systems Architecture*