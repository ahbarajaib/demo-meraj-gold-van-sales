# Meraj Gold Van Sales — Full-Stack Architecture Blueprint
*Production-Grade Technical Specification: Backend, Database, Authentication, Offline Sync & Zoho Integration*

---

## 1. Executive Summary & System Overview

**Meraj Gold Van Sales** is a specialized mobile-first Route-To-Market (RTM) and Van Sales Management System tailored for FMCG distribution (spices, grains, oils, foodstuff) in the United Arab Emirates.

The platform coordinates two primary user roles:
1. **Van Sales Reps (Field Drivers)**: Drive allocated vans across designated UAE territories (Deira, Bur Dubai, Karama, Al Quoz, Sharjah), issue VAT-compliant tax invoices, collect cash payments or deliver on credit terms, record on-route vehicle expenses (petrol, parking, tolls) with attached bill photos, monitor fleet sales leaderboards, and execute end-of-day cash settlements.
2. **Operations & Finance Admin (Fatima Al Mansoori)**: Manages product pricing, stock transfers, customer credit balances, dynamic fleet registration, verifies expense bill receipts, reconciles daily cash handovers into the Central Company Vault, and exports structured CSV reports for **Zoho Books**.

### Recommended Production Technology Stack

| Layer | Recommended Technology | Justification |
| :--- | :--- | :--- |
| **Frontend Web / Admin** | React 18 / Next.js 14+ (App Router) | Server-side rendering for admin dashboards, high performance, native TypeScript support. |
| **Mobile / Field App** | React Native (Expo) or Progressive Web App (PWA) | Camera access for receipt snapping, offline caching, Bluetooth thermal printer integration. |
| **Backend API** | Node.js (NestJS / Fastify) or Python (FastAPI) | High-throughput asynchronous request handling, structured modular architecture, native OpenAPI/Swagger generation. |
| **Database** | PostgreSQL 16+ | ACID compliance for monetary balances, JSONB support for order line snapshots, robust indexing. |
| **ORM / Query Builder** | Prisma ORM or Drizzle ORM | End-to-end type safety shared between frontend and backend. |
| **File / Media Storage** | AWS S3 or Cloudflare R2 | Secure object storage for bill photos, receipts, and generated PDF tax invoices. |
| **Caching & Queues** | Redis + BullMQ | Shift session storage, rate limiting, and background processing for Zoho CSV generation. |
| **Accounting Integration** | Zoho Books CSV Pipeline & API v3 | Manual 1-click CSV imports with upgrade path to direct OAuth2 REST API. |

---

## 2. Authentication, Shift Lifecycle & 14-Hour Auto-Logout

In FMCG van distribution, sales reps begin early morning shifts (loading vans at warehouses) and return in the late afternoon or evening for inventory check-in and cash handover.

### 14-Hour Shift Specification
1. **Login & Shift Initialization**:
   * When a driver logs into the van app, the backend generates an access token (JWT) and creates an active `shift_sessions` record in PostgreSQL and Redis.
   * The JWT payload contains `userId`, `vanId`, `shiftId`, and `exp = issuedAt + (14 * 60 * 60)`.
2. **Active Shift Tracking**:
   * Redis key: `shift:{userId}:session` stores `shift_start_timestamp` and `last_active_timestamp`.
   * Frontend displays a live shift badge (*"Shift Active · Van 2 · Auto-lock in X hrs"*).
3. **14-Hour Expiration & Auto-Lock**:
   * Exactly 14 hours after shift initiation, the token expires.
   * If the driver is mid-order, the client caches the pending draft locally in IndexedDB/SQLite.
   * The app transitions into an **End-of-Shift Lock Screen**, displaying:
     * Total cash collected during the 14-hour shift.
     * Itemized fuel and parking expenses logged with bill photos.
     * Net cash required for handover to Admin.
     * Button: *"Proceed to Cash Handover & Sign Out"*.
4. **Security & Device Binding**:
   * One active shift per van at any given time. If another driver attempts to sign into the same van, a supervisor override PIN is required.

---

## 3. Database Schema (PostgreSQL DDL)

Below is the complete production database schema in PostgreSQL SQL syntax.

```sql
-- Enums
CREATE TYPE user_role AS ENUM ('admin', 'salesperson', 'warehouse_manager');
CREATE TYPE payment_method AS ENUM ('Cash', 'Credit');
CREATE TYPE payment_status AS ENUM ('Paid', 'Unpaid');
CREATE TYPE expense_status AS ENUM ('Recorded', 'Approved', 'Rejected');
CREATE TYPE settlement_status AS ENUM ('Pending_Handover', 'Confirmed');

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role user_role NOT NULL DEFAULT 'salesperson',
    phone VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Vans Table
CREATE TABLE vans (
    id SERIAL PRIMARY KEY,
    van_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'Van 1', 'Van 2'
    route_name VARCHAR(150) NOT NULL,       -- e.g., 'Deira – Karama'
    plate_number VARCHAR(50),               -- e.g., 'Dubai C-49120'
    assigned_rep_id INT REFERENCES users(id) ON DELETE SET NULL,
    phone VARCHAR(50),
    stock_factor NUMERIC(3, 2) DEFAULT 1.0,
    cash_handed_over NUMERIC(12, 2) DEFAULT 0.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Shift Sessions Table (14-Hour Enforcement)
CREATE TABLE shift_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    van_id INT NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
    shift_start TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL, -- shift_start + 14 hours
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    closed_at TIMESTAMP WITH TIME ZONE,
    ip_address VARCHAR(45),
    user_agent TEXT
);
CREATE INDEX idx_shift_sessions_active ON shift_sessions(user_id, expires_at) WHERE is_revoked = FALSE;

-- 4. Customers Table
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    company_name VARCHAR(200),
    area VARCHAR(100) NOT NULL,
    customer_type VARCHAR(50) NOT NULL,    -- Supermarket, Grocery, Caterer, Restaurant
    phone VARCHAR(50) NOT NULL,
    trn VARCHAR(50) DEFAULT '—',            -- UAE Tax Registration Number (15 digits)
    vat_status VARCHAR(20) DEFAULT 'Registered',
    balance NUMERIC(12, 2) DEFAULT 0.00,   -- Outstanding credit amount
    credit_terms VARCHAR(50) DEFAULT 'Cash', -- Cash, 15 days, 30 days, 45 days
    assigned_van_id INT REFERENCES vans(id) ON DELETE SET NULL,
    address TEXT NOT NULL,
    gps_lat NUMERIC(9, 6),
    gps_lng NUMERIC(9, 6),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Products Table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(100) NOT NULL DEFAULT 'Meraj Gold',
    category VARCHAR(50) NOT NULL,          -- Spices, Rice, Oils, Pulses, Flours
    sku_prefix VARCHAR(50) NOT NULL,
    image_url TEXT,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Product Variants Table
CREATE TABLE product_variants (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    size VARCHAR(50) NOT NULL,              -- 100g, 250g, 1kg, 5kg, 5L
    price NUMERIC(10, 2) NOT NULL,          -- Selling price in AED
    cost NUMERIC(10, 2) NOT NULL,           -- Unit cost in AED
    warehouse_stock INT NOT NULL DEFAULT 0,
    barcode VARCHAR(100) UNIQUE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 7. Van Inventory Table (Physical Stock in each Van)
CREATE TABLE van_inventory (
    id SERIAL PRIMARY KEY,
    van_id INT NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
    variant_id INT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(van_id, variant_id)
);

-- 8. Orders Table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'INV-2026-0014'
    customer_id INT NOT NULL REFERENCES customers(id),
    van_id INT NOT NULL REFERENCES vans(id),
    salesperson_id INT NOT NULL REFERENCES users(id),
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    order_time TIME NOT NULL DEFAULT CURRENT_TIME,
    payment_method payment_method NOT NULL DEFAULT 'Cash',
    payment_status payment_status NOT NULL DEFAULT 'Paid',
    discount_pct NUMERIC(4, 2) DEFAULT 0.00,
    subtotal NUMERIC(12, 2) NOT NULL,
    vat_rate NUMERIC(4, 2) NOT NULL DEFAULT 5.00,
    vat_amount NUMERIC(12, 2) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    printed_count INT DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Order Items Table
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    variant_id INT NOT NULL REFERENCES product_variants(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL,
    line_subtotal NUMERIC(12, 2) NOT NULL,
    line_vat NUMERIC(12, 2) NOT NULL,
    line_total NUMERIC(12, 2) NOT NULL
);

-- 10. Van Expenses Table (Fuel, Parking, Tolls)
CREATE TABLE van_expenses (
    id SERIAL PRIMARY KEY,
    expense_ref VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'EXP-2026-0081'
    van_id INT NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
    salesperson_id INT NOT NULL REFERENCES users(id),
    category VARCHAR(100) NOT NULL,          -- Fuel / Petrol, Parking, Salik, Maintenance
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    notes TEXT NOT NULL,
    receipt_image_url TEXT,                  -- Cloudflare R2 / S3 URL
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expense_time TIME NOT NULL DEFAULT CURRENT_TIME,
    status expense_status NOT NULL DEFAULT 'Recorded',
    verified_by_id INT REFERENCES users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Van Settlements Table (End-of-Day Handover)
CREATE TABLE van_settlements (
    id SERIAL PRIMARY KEY,
    settlement_ref VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'STL-2026-0042'
    van_id INT NOT NULL REFERENCES vans(id),
    salesperson_id INT NOT NULL REFERENCES users(id),
    gross_cash_collected NUMERIC(12, 2) NOT NULL,
    total_expenses_deducted NUMERIC(12, 2) NOT NULL,
    net_cash_deposited NUMERIC(12, 2) NOT NULL,
    settled_date DATE NOT NULL DEFAULT CURRENT_DATE,
    settled_time TIME NOT NULL DEFAULT CURRENT_TIME,
    confirmed_by_id INT NOT NULL REFERENCES users(id),
    vault_deposit_ref VARCHAR(100) NOT NULL,
    status settlement_status NOT NULL DEFAULT 'Confirmed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Central Company Vault Transactions Table
CREATE TABLE vault_ledger (
    id SERIAL PRIMARY KEY,
    transaction_ref VARCHAR(50) UNIQUE NOT NULL,
    source_type VARCHAR(50) NOT NULL,        -- 'Van_Cash_Settlement', 'Adjustment'
    source_id INT,                           -- References van_settlements(id)
    amount NUMERIC(12, 2) NOT NULL,
    balance_after NUMERIC(14, 2) NOT NULL,
    performed_by_id INT NOT NULL REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Audit Logs Table
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    action VARCHAR(100) NOT NULL,            -- e.g., 'CREATE_ORDER', 'APPROVE_EXPENSE'
    entity_name VARCHAR(100) NOT NULL,       -- 'Order', 'VanExpense', 'Settlement'
    entity_id VARCHAR(100) NOT NULL,
    details JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. Backend API Endpoints (RESTful Architecture)

### 4.1 Authentication & Shift Operations
* `POST /api/v1/auth/login`
  * **Payload**: `{ email, password, role, vanId }`
  * **Behavior**: Validates credentials. If role is salesperson, initiates a 14-hour shift session. Returns JWT in an `httpOnly` secure cookie.
* `POST /api/v1/auth/logout`
  * Revokes current JWT and marks shift session as closed.
* `GET /api/v1/auth/shift-status`
  * Returns `{ shiftId, shiftStart, expiresAt, remainingMinutes, isExpired }`.

### 4.2 Field Van Sales & Invoicing
* `GET /api/v1/sales/van-stock`
  * Returns live physical quantity of all product variants in the authenticated van.
* `POST /api/v1/sales/orders`
  * **Payload**: `{ customerId, discountPct, notes, items: [[variantId, qty]] }`
  * **DB Transaction**:
    1. Verifies van inventory has sufficient stock.
    2. Inserts record into `orders` (computes 5% UAE VAT).
    3. Inserts line items into `order_lines`.
    4. Decrements `van_inventory` atomically (`quantity = quantity - ordered_qty`).
    5. If payment is `Credit`, increments `customers.balance`.
    6. Emits WebSocket event to Admin Dashboard and Fleet Leaderboard.
* `GET /api/v1/sales/orders/{id}/pdf`
  * Streams a thermal print-ready or A4 PDF tax invoice containing TRN and Meraj Gold branding.

### 4.3 Van Expenses & Receipt Image Upload
* `POST /api/v1/expenses`
  * **Payload (Multipart Form Data)**:
    * `category`: string (e.g. `'Fuel / Petrol'`, `'Parking'`)
    * `amount`: numeric (e.g. `120.00`)
    * `notes`: string
    * `receipt`: binary image file (JPEG / PNG / WebP)
  * **Behavior**:
    1. Uploads receipt image to Object Storage (S3 / R2).
    2. Stores expense record in `van_expenses`.
    3. Deducts amount immediately from the van's active cash in hand.
* `GET /api/v1/expenses`
  * Supports filters: `?vanId=2&date=2026-11-30&status=Recorded`.
* `PATCH /api/v1/expenses/{id}/verify`
  * Admin approval endpoint to confirm receipt authenticity.

### 4.4 Treasury, Settlement & Reconciliation
* `GET /api/v1/treasury/summary`
  * Returns:
    * `mainVaultBalance`: current cleared balance in Emirates NBD / Central Vault.
    * `totalFloatingCash`: sum of net cash in hand across all vans.
    * `totalFleetSalesToday`: aggregate cash + credit sales.
    * `totalFleetExpensesToday`: sum of fuel/parking disbursements.
* `POST /api/v1/treasury/settle-van`
  * **Payload**: `{ vanId, confirmedCashReceived }`
  * **DB Transaction**:
    1. Locks van record with `FOR UPDATE`.
    2. Validates `confirmedCashReceived` equals calculated net cash in hand.
    3. Increments `vans.cash_handed_over`.
    4. Credits `vault_ledger` with the received funds.
    5. Marks all `Recorded` expenses for this van as `Approved`.
    6. Creates `van_settlements` record.

### 4.5 Zoho Books CSV Export Endpoints
* `GET /api/v1/integrations/zoho/invoices.csv?date=2026-11-30`
  * Streams RFC-4180 formatted CSV matching Zoho Books Invoices Import template.
* `GET /api/v1/integrations/zoho/expenses.csv?date=2026-11-30`
  * Streams RFC-4180 formatted CSV matching Zoho Books Expense Import template.
* `GET /api/v1/integrations/zoho/eod-summary.csv?date=2026-11-30`
  * Streams consolidated daily journal summary for Zoho General Ledger booking.

---

## 5. Offline-First Synchronization Architecture

Van delivery routes frequently encounter poor mobile reception (e.g., basement loading bays in supermarkets, remote desert highway segments). The field app must operate offline without disruption.

```mermaid
flowchart TD
    Driver[Van Sales Driver App]
    LocalDB[(Local SQLite / WatermelonDB)]
    SyncEngine[Background Sync Engine]
    Server[Production Backend API]
    Postgres[(PostgreSQL Master DB)]

    Driver -->|Create Order / Bill| LocalDB
    LocalDB -->|Optimistic UI Update| Driver
    LocalDB -->|Queued Mutations| SyncEngine
    SyncEngine -->|Online Check & Auth| Server
    Server -->|Atomic Transaction| Postgres
    Postgres -->|Confirmed Timestamp| Server
    Server -->|Sync ACK & ID Mapping| SyncEngine
    SyncEngine -->|Mark Synced| LocalDB
```

### Sync Strategy
1. **Local-First Storage**:
   * Uses **WatermelonDB** or **SQLite** on the driver's device.
   * Product catalogue, customer balances, and current van stock are cached locally.
2. **Mutation Queue**:
   * Each offline order or expense receives a local UUID and monotonic counter (`seq_id`).
   * Stored in a local `pending_mutations` queue.
3. **Receipt Photos Offline**:
   * Photos are saved locally to the device's persistent file system.
   * When network connectivity is re-established, the background task uploads photos to S3 and updates the expense record with the remote URL.
4. **Idempotency & Replay Protection**:
   * All write APIs require an `Idempotency-Key: {localUUID}` header to guarantee no duplicate orders or double deductions occur on connection blips.

---

## 6. Zoho Books Integration Specifications

### 6.1 Invoices CSV Specification
Zoho Books accepts batch invoice imports via CSV. The generated file adheres to the following column definitions:

| Zoho Column Name | Data Type | Source Field | Example Value |
| :--- | :--- | :--- | :--- |
| **Invoice Date** | Date (YYYY-MM-DD) | `orders.order_date` | `2026-11-30` |
| **Invoice Number** | String | `orders.invoice_number` | `INV-2026-0014` |
| **Customer Name** | String | `customers.name` | `Al Noor Supermarket` |
| **Due Date** | Date (YYYY-MM-DD) | Credit term offset or same day | `2026-12-30` |
| **Item Name** | String | `products.name` + `variants.size` | `Basmati Rice (10kg)` |
| **Item SKU** | String | `product_variants.barcode` | `6291001020` |
| **Quantity** | Integer | `order_items.quantity` | `8` |
| **Item Price** | Numeric | `product_variants.price` | `84.00` |
| **Discount %** | Numeric | `orders.discount_pct` | `0.00` |
| **Tax Name** | String | Fixed | `VAT 5%` |
| **Tax %** | Numeric | Fixed | `5.00` |
| **Item Total** | Numeric | Line total with tax | `705.60` |
| **Payment Mode** | String | `orders.payment_method` | `Cash` or `Credit` |
| **Invoice Status** | String | `orders.payment_status` | `Paid` or `Unpaid` |

### 6.2 Expenses CSV Specification
Maps van petty cash disbursements directly into the Zoho Books Chart of Accounts:

| Zoho Column Name | Field Mapping | Logic / Rule |
| :--- | :--- | :--- |
| **Expense Date** | `van_expenses.expense_date` | `2026-11-30` |
| **Expense Account** | Category Mapping | `Fuel / Petrol` $\rightarrow$ `Automobile Expense`<br>`Parking/Salik` $\rightarrow$ `Travel & Tolls`<br>`Maintenance` $\rightarrow$ `Repairs & Maintenance` |
| **Paid Through** | Van Petty Cash Account | `Petty Cash - Van 2 (Rashid Khan)` |
| **Amount** | `van_expenses.amount` | `120.00` |
| **Tax Name** | Fixed | `VAT 5%` |
| **Vendor Name** | Parsed from Notes | `ENOC Service Station` |
| **Reference#** | `van_expenses.expense_ref` | `EXP-2026-0081` |
| **Notes** | Description + Driver | `Special 95 Full tank · Van 2 (Rashid Khan)` |

---

## 7. Security, Auditing & Compliance

1. **Role-Based Access Control (RBAC)**:
   * Drivers can **only** read and modify data for their assigned van.
   * Admin Fatima has read/write privileges across all vans, vault balances, and reports.
2. **Immutable Financial Audit Log**:
   * Every invoice creation, expense logging, cash settlement, and stock transfer inserts a row into `audit_logs`.
   * Log entries cannot be updated or deleted (`REVOKE UPDATE, DELETE ON audit_logs FROM public`).
3. **UAE FTA Tax Compliance**:
   * Invoices generate sequential invoice numbers without gaps (`INV-YYYY-XXXX`).
   * Displays seller TRN, buyer TRN (if registered), breakdown of gross amount, 5% VAT rate, and total in AED.

---

## 8. Migration Roadmap from Prototype to Full-Stack

| Phase | Duration | Scope | Deliverables |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Week 1–2 | Database & API Setup | PostgreSQL schema setup, NestJS/FastAPI boilerplate, JWT authentication with 14h auto-logout. |
| **Phase 2** | Week 3–4 | Core Van Sales API | Stock management, customer master, invoice generation, thermal print PDF service. |
| **Phase 3** | Week 5 | Expenses & Cloud Media | S3/R2 image upload, expense management, receipt verification UI. |
| **Phase 4** | Week 6 | Cash Settlement & Treasury | Net cash calculation, handover verification, vault accounting, fleet leaderboard. |
| **Phase 5** | Week 7 | Zoho CSV & Offline Engine | Zoho Books CSV pipeline validation, WatermelonDB offline sync, pilot field test in Van 2. |

---
*Document Version: 1.0.0 — Meraj Gold IT & Systems Architecture*
