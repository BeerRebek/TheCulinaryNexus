# Restaurant CRM & POS Platform

Welcome to the Full-Stack Restaurant CRM and POS Management Application. This platform is custom-built to manage a restaurant end-to-end—encompassing the Kitchen Display System (KDS), Table Management, Guest Waitlists, Reservations, Billing, and deep Analytics.

## Technology Stack

### Frontend UI
- **Framework**: React 19 + TypeScript
- **State Management**: Zustand (with Persisted storage modules)
- **Styling**: Tailwind CSS & Vanilla styling frameworks
- **Icons**: Lucide React
- **Build Tool**: Vite

### Backend API
- **Runtime**: Node.js
- **Server**: Express.js
- **Database Architecture**: SQLite3 (Local binary)

---

## 💾 Database Information

The application utilizes a lightweight, standalone, and high-performance **SQLite Database**. 

- **Database Location**: `backend/database.sqlite`
- **Database Credentials**: SQLite uses a local binary file. Therefore, **there are no usernames, passwords, or external ports required** to access it! It is entirely self-contained. 
- **DB Setup**: The system automatically generates the `database.sqlite` file and structurally seeds all underlying tables (`users`, `tables`, `orders`, `menu`, etc.) the very first time you boot the backend server.

---

## 🚀 How to Run the Project (Local Development)

The easiest way to run both the Frontend and the Backend simultaneously is with our unified command.

### One-Command Boot

Open your terminal in the root directory and simply run:

```bash
npm start
```

This will automatically launch the **Vite React UI** and the **Express/SQLite Backend** in parallel! Your browser will navigate to `http://localhost:5173`.

---

### Running Manually Separated

Because the project is separated into a strict Frontend (`src`) and Backend (`backend`), you can also run them simultaneously in **two separate terminal windows**.

### Step 1: Start the Backend (API & Database)
1. Open up a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install the necessary server packages:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   npm start
   ```
> The API will now boot up and attach itself to `http://localhost:5000`. You will see "Database seeded successfully" indicating the SQLite binary is awake.

### Step 2: Start the Frontend (UI)
1. Open a **second** terminal window in the root directory of the project:
   ```bash
   # (Ensure you are in the root directory containing vite.config.ts)
   ```
2. Install the React packages:
   ```bash
   npm install
   ```
3. Fire up the Vite development server:
   ```bash
   npm run dev
   ```
> The Frontend UI will now boot up and bind to `http://localhost:5173`. Open this URL in your web browser.

---

## 🔗 Architecture Overview

- **Zustand Optimistic UI**: The Frontend uses aggressive optimistic rendering. Operations (like booking a table or taking an order payload) render instantly on the screen but are secretly rolled back if the backend SQLite engine explicitly rejects them (e.g. HTTP 400 or HTTP 409 errors).
- **Floor Plan Engine**: Managed entirely locally through `tablesPage.tsx`, allowing Admins to design dynamic table positioning seamlessly without hitting source code.
- **Waitlist Pipeline**: Cross-references physical tables against inbound capacity bounds natively.
- **Analytics Engine**: All data parses dynamically out of the SQLite instances—running aggregations on gross vs net, localized GST tax logic, and real-time ledger outputs!

## 🌟 Recently Added Features (v2 Core Updates)
- **Dynamic User Management & Role-Based Access Control (RBAC)**: Added a secure persistent login node securely tied to SQLite. Admins possess the exclusive right to create new users, restrict configurations on lower roles, and limit dashboard capabilities natively via `settingsRepository`.
- **Global Time-Travel Analytics**: Fused a global architectural absolute date constraint right into the Application's core layout. Both macro analytics (Dashboards, KPIs) and atomic ledgers (Order Details, Itemized Sales) explicitly restrict their mathematical limits between `startDate` and `endDate` parameters.
- **Advanced Inventory Matrix**: Re-engineered the inventory node to logically split out live warehouse thresholds natively from time-series logs (Wastage, Adjustments, Consumption). The Consumption ledger beautifully respects the Global Time-Travel engine limits without corrupting "moment-in-time" live stock counts.

---

Happy coding!
