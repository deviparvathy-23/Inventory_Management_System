# Inventory Management System (IMS Manage)

A robust, enterprise-ready **Inventory Management System (IMS)** featuring a decoupled architecture: a high-performance **Python (FastAPI) backend**, a responsive **React (Vite) frontend**, and a **PostgreSQL database** hosted on Supabase.

---

## 🏗️ Tech Stack

*   **Frontend**: React (Vite), React Router DOM, Recharts (Data Visualization), Lucide Icons, Axios.
*   **Backend**: Python, FastAPI (High-performance ASGI framework), SQLAlchemy (ORM), Uvicorn, PyJWT & Cryptography, Pydantic (data parsing and validation).
*   **Database**: Supabase PostgreSQL.

---

## 🎯 Highlighted Management Features

This system is engineered with a strict focus on data integrity, audit logs, and business intelligence. Core modules include:

### 1. Product & Inventory Management
*   **Full CRUD Lifecycle**: Seamlessly add, edit, track, and delete items.
*   **Price Book Tracking**: Manages distinct pricing structures including unit *buying price* and *selling price*.
*   **Stock Threshold Auditing**: Integrates custom threshold alerts (`min_threshold`). If stock levels dip below the threshold, the system displays warning alerts on the dashboard to prevent stockouts.

### 2. Category Organization
*   **Product Classification**: Group items into categories (e.g., Electronics, Groceries, Apparel) to streamline indexing.
*   **Valuation Reports**: Integrates with analytics to report aggregate valuations group-by-category.

### 3. Supplier Registry
*   **Merchant Logs**: Full registry of supplier names, primary contact persons, emails, phones, and addresses.
*   **Supply Association**: Tracks which supplier provides which product for efficient restocking.

### 4. Purchase Ledger Management (Restocking)
*   **Inventory Replenishment**: Automates restocking. Creating a purchase ledger record instantly increases product stock in the database.
*   **Financial Audit**: Tracks historic purchase dates, unit costs, quantities, and totals.

### 5. Sales & Transaction Tracking
*   **Instant Stock Deductions**: Logging a sale automatically validates available stock, checks for threshold alerts, and deducts items upon checkpw.
*   **Revenue Generation**: Captures precise transaction values, unit selling prices, and dates to populate financial reports.

### 6. Analytics & Reports Dashboard
*   **Real-time Business Intelligence**: Dashboard summaries displaying total inventory valuation (in ₹), total sales revenue, and low-stock count.
*   **Interactive Visualizations**: Renders responsive area and bar charts tracking weekly revenue trends and item quantity distributions.
*   **Detailed Exports**: Generates tabular summaries showing sales velocity and individual category valuation percentages.

### 7. User & Access Control Management
*   **Role-Based Access Control (RBAC)**: Distinguishes between **Admin** and **Staff** accounts.
*   **Security & Encryption**: Full JWT stateless authorization and cryptographically secure `bcrypt` password verification.

---

## 🛠️ Getting Started

### Prerequisites
*   Node.js (v18+)
*   Python (v3.10+)
*   Active PostgreSQL or Supabase instance

### Database Seeding
The database schema and initial admin credentials are listed under `/database/schema.sql`. You can execute this script on your PostgreSQL instance:
*   **Default Admin Username**: `admin` (or `admin@inventory.com`)
*   **Default Admin Password**: `Admin@123`

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file inside `backend/` and configure:
   ```env
   DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<dbname>
   JWT_SECRET_KEY=your_super_secret_hex_key
   JWT_ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=1440
   ```
5. Run the server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm modules:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the provided address (usually `http://localhost:5173`) in your browser to access the interface.
