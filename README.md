# Veltro

Veltro is a simulated financial technology platform with a public product website and a separately maintained API backend. It does not provide real banking, external transfers, payment processing, or loan disbursement.

## Project folders

- [Frontend application and setup](./frontend/README.md)
- [Backend source and setup](./backend/README.md)
- [Backend API specification](./backend/openapi.json)
- [Backend Postman collection](./backend/postman.collection.json)
- [Backend source notes](./backend/veltro.md)

## Run both apps locally

You need Node.js 20.19+ with npm and a running MongoDB instance. Open two PowerShell terminals from this project folder.

### 1. Start the backend

In the first terminal:

```powershell
cd backend
npm install
```

The backend uses `backend/.env`. It is already present in this project; check that `MONGO_URI` points to your MongoDB instance and `JWT_ACCESS_SECRET` is configured. Keep MongoDB running, then start the API:

```powershell
npm run dev
```

The backend should be available at `http://localhost:5000`; check `http://localhost:5000/health` to confirm it is responding. The existing `backend/.env` includes a separate `PROFILE_DATA_SECRET` used to encrypt required NIN values. Keep it private and backed up. Run `npm run seed` once from `backend` to load the biller and loan catalogue. To create the initial administrator too, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before seeding. After signing in with that account, open `/admin` in the frontend to manage users, loan applications, reports, audit logs, and support tickets.

### 2. Start the frontend

In the second terminal, from this project folder:

```powershell
cd frontend
npm install
npm run dev
```

The frontend uses the existing `frontend/.env` file, with the API URL set to `http://localhost:5000/api/v1`. Open the local URL printed by Vite (normally `http://localhost:5173`). Public marketing pages work without the backend; registration, login and protected account data need the backend and MongoDB.

Stop either development server with `Ctrl+C` in its terminal. See the [frontend README](./frontend/README.md) and [backend README](./backend/README.md) for further details.
