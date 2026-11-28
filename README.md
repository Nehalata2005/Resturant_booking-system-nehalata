# Restaurant Booking System By Neha

A full-stack multi-restaurant table reservation system with an Airbnb-style booking flow, interactive per-restaurant seating arrangements, Gmail-based booking history, MongoDB persistence, and per-restaurant Admin Panels.

## Project Structure

```text
ResturantBooking/
├── backend/        # Node.js + Express + Mongoose REST API (also serves /admin)
├── frontend/       # Next.js + TypeScript + Tailwind CSS customer booking app
└── admin/          # Pure HTML, CSS & Vanilla JS admin dashboard
```

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend:** Node.js, Express, Mongoose (MongoDB)
- **Admin Panel:** HTML5, CSS3, Vanilla JavaScript
- **Database:** MongoDB

---

## Features

### Customer Frontend (`frontend/`)
- **Restaurant Overview Page:** Editorial white & terracotta UI with restaurant gallery, dining zone descriptions, curated categorized menu (`Starters`, `Mains`, `Signatures`, `Desserts & Drinks`), and guest reviews.
- **Airbnb-Style 2-Step Direct Booking Flow:**
  1. **Step 1 — Guest Details:** Enter full name, phone number, optional email, date, time slot, party size, and special requests. (No customer login or OTP required.)
  2. **Step 2 — Interactive Seating Arrangement & Confirm:** View all 4 dining zones (**Main Dining**, **Window & Patio**, **Rooftop Lounge**, **VIP Cabins**) in **All Zones (Full View)**, single-zone 2D floor plans, or **All Tables Grid**, then confirm instantly to receive a booking code (`NR-XXXX`).
- **My Bookings:** Look up reservations and cancel confirmed bookings.

### Admin Panel (`admin/`)
- **Reservations Manager:** Filter by date or status (`confirmed`, `seated`, `completed`, `cancelled`), seat guests, complete visits, cancel, or delete bookings.
- **Live Seating Map:** Real-time view of table availability and assigned guests per date and time slot across all 4 zones.
- **Manage Tables:** Add new tables, toggle `available` / `maintenance` status, or remove tables.

---

## Tester Admin Credentials (Per Restaurant)

Each restaurant has its own dedicated Admin ID & Password (scoped to that venue's bookings, live floor map, and tables), plus a Super Admin account for all venues:

| Scope / Restaurant | Admin ID | Password |
| :--- | :--- | :--- |
| **Super Admin (All Restaurants)** | `admin@admin.com` | `admin123` |
| **Neha's Royal Courtyard** | `courtyard@admin.com` | `courtyard123` |
| **Neha's Rooftop Bistro** | `rooftop@admin.com` | `rooftop123` |
| **Neha's Coastal Lounge** | `coastal@admin.com` | `coastal123` |

*(Customer booking is direct — no user login or email OTP required. Customers enter their Gmail during booking and can view all past & upcoming reservations in **My Bookings** using that Gmail.)*

---

## Environment Setup (Dummy / Example Values)

Copy `backend/.env.example` to `backend/.env` and replace the placeholders with your own credentials:

### Backend `.env` (`backend/.env`)
```env
PORT=5001
MONGO_URI=mongodb+srv://<db_user>:<db_password>@<cluster>.mongodb.net/
DB_NAME=<your_db_name>
DEFAULT_USER_ID=guest@example.com
DEFAULT_USER_PASS=<your_user_password>
DEFAULT_ADMIN_ID=admin@example.com
DEFAULT_ADMIN_PASS=<your_admin_password>
```

### Frontend `.env.local` (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

---

## How to Run Locally

### 1. Start the Backend API (and Admin Panel)
```bash
cd backend
cp .env.example .env   # then fill in your MongoDB URI & admin credentials
npm install
npm start
```
- Backend API runs at: `http://localhost:5001`
- Admin Panel is served at: `http://localhost:5001/admin/`
- On first startup, **17 default tables** are automatically seeded into MongoDB.

### 2. Start the Customer Frontend
```bash
cd frontend
npm install
npm run dev
```
- Frontend runs at: `http://localhost:3000`

### 3. Open the Admin Panel
- Visit `http://localhost:5001/admin/` in your browser (or open `admin/index.html` directly).
- Sign in using the `DEFAULT_ADMIN_ID` and `DEFAULT_ADMIN_PASS` configured in your `backend/.env`.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check server & MongoDB connection |
| `POST` | `/api/auth/login` | Admin credential verification |
| `GET` | `/api/tables` | List tables with live slot availability (`?date=&timeSlot=&zone=`) |
| `POST` | `/api/tables` | Add a new table (Admin) |
| `PATCH` | `/api/tables/:id` | Update table details/status (Admin) |
| `DELETE` | `/api/tables/:id` | Remove a table (Admin) |
| `GET` | `/api/bookings` | List bookings (`?email=&date=&status=`) |
| `POST` | `/api/bookings` | Create a direct table reservation |
| `PATCH` | `/api/bookings/:id` | Update booking status |
| `DELETE` | `/api/bookings/:id` | Delete a booking (Admin) |
| `GET` | `/api/stats` | Dashboard summary statistics (Admin) |
