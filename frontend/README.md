# Veltro frontend

React, TypeScript and Vite public website and customer application for the simulated Veltro platform. Public marketing routes are available without a backend; account registration, login, and protected account data require the API.

## Start the frontend

Requirements: Node.js 20.19+ and npm.

```powershell
cd frontend
npm install
npm run dev
```

The existing `.env` file sets `VITE_API_BASE_URL=http://localhost:5000/api/v1`. Start and configure the backend separately using [the backend README](../backend/README.md). The API requires MongoDB and a JWT secret. Set `CLIENT_URL=http://localhost:5173` in `backend/.env` for Vite.

## Routes

Public pages: `/`, `/about`, `/banking`, `/loans`, `/savings`, `/features`, `/faq`, `/privacy`, `/terms`, `/login`, `/register`, and `/forgot-password`. The authenticated account area is `/app` with account tools under `/app/:section`; cards are at `/app/cards`. The role-protected admin console is `/admin`.

Public pages and calculators work independently. After sign-in, users must complete profile setup with a date of birth, NIN, profile photo and transaction PIN before they can use account pages. Authentication and protected account data use the configured backend.

## Build

```powershell
npm run build
npm run preview
```

See the [API OpenAPI specification](../backend/openapi.json) for backend routes. Veltro is a simulated financial technology platform, not a bank or financial institution.
