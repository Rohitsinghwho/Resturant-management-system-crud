# Spice Garden — Order Management System

An internal tool for tracking customer orders across a restaurant's kitchen — from order placement through preparation to completion.

## Tech stack

- **Backend:** Node.js, Express, TypeScript, Zod (validation), Prisma (ORM)
- **Database:** PostgreSQL (hosted on [Neon](https://neon.tech))
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router

## Project structure

```
.
├── backend/      Express API server
└── frontend/     React UI
```

---

## Prerequisites

- Node.js 18+ and npm
- A Postgres database connection string (e.g. from [Neon](https://neon.tech) — free tier works fine)

---

## 1. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (copy `.env.example` if present) with:

```
DATABASE_URL=postgresql://user:password@your-neon-host/dbname?sslmode=require
PORT=5000
```

Generate the Prisma client and push the schema to your database:

```bash
npm run prisma:generate
npm run prisma:push
```

Start the backend in dev mode (auto-restarts on file changes):

```bash
npm run dev
```

The API will be running at `http://localhost:5000`, with all routes mounted under `/api/v1`.

Confirm it's alive:

```bash
curl http://localhost:5000/health
# {"status":"ok"}
```

---

## 2. Frontend setup

In a **separate terminal**:

```bash
cd frontend
npm install
npm run dev
```

The app will be running at `http://localhost:5173`. It automatically proxies any `/api/...` request to the backend on port 5000 — no extra configuration needed, as long as the backend is running first.

Open `http://localhost:5173` in your browser.

---

## 3. Using the app

### Orders

- The home page (`/`) lists every order, with filters for status (Confirmed, Preparing, Ready, Completed, Cancelled) and a search box for order number or customer name.
- Click any order row to view its full details — items, customer info, and current status.
- From the order detail page, advance the order's status using the buttons in the sidebar. Only valid next steps are shown (e.g. a Confirmed order can move to Preparing or Cancelled, not straight to Completed).
- Click **Create Order** to start a new order. You can either:
  - Search for and select an **existing customer**, or
  - Switch to the **New customer** tab and enter their details inline.
  - Add one or more line items (name, quantity, price), and submit. New orders always start in the `Confirmed` status.

### Customers

- The Customers page (`/customers`) lists everyone registered in the system, with a search box (matches name, phone, or email).
- Click **Add Customer** to open a quick form for registering someone without placing an order at the same time.
- Each row has a delete action to remove a customer (only possible if they have no orders on file).

---

## Order status lifecycle

Orders move through a fixed set of states, enforced by the backend:

```
CONFIRMED → PREPARING → READY → COMPLETED
     ↓            ↓          ↓
         CANCELLED (from any non-terminal state)
```

`COMPLETED` and `CANCELLED` are final — no further changes are possible from either.

---

## Troubleshooting

**Frontend shows a network error / orders never load**
Make sure the backend is running first (`npm run dev` in `backend/`) and listening on port 5000. Check the backend terminal for errors.

**`prisma db push` fails to connect**
Double-check `DATABASE_URL` in `backend/.env` — it must include `?sslmode=require` for Neon connections.

**Port already in use**
Change `PORT` in `backend/.env`, and update the `target` in `frontend/vite.config.ts` to match.