# Shelfwise — Library Management System

## Folder structure

- `frontend/` — React, Vite, Tailwind CSS, React Router
- `backend/` — Node.js, Express, mysql2
- `database/` — MySQL schema (`schema.sql`)
- `docs/` — Project plan and screen designs

## Prerequisites

- Node.js 22+
- MySQL 8+

## Setup and run

### 1. Database

Run `database/schema.sql` in your local MySQL server to create `library_db`, its tables, and the default categories.

### 2. Backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and update `DATABASE_URL` with your MySQL username and password.

Start the backend in development mode:

```bash
npm run dev
```

Or production mode:

```bash
npm start
```

The API runs on `http://localhost:5000`. Test the health endpoint:

```bash
curl http://localhost:5000/api/health
```

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL printed in the terminal (usually `http://localhost:5173`). Any request to `/api/*` is proxied to `http://localhost:5000`.
