# Veltro Banking API

Simulated Nigerian digital banking backend. All money is stored as integer kobo. No external payments or real financial services are used.

## Setup

1. Configure `.env` with your MongoDB connection, JWT secret and separate `PROFILE_DATA_SECRET`. A `.env` file is already present in this project; do not replace it with `.env.example`. `.env.example` documents the expected variables.
2. Install dependencies: `npm install`
3. Start MongoDB and seed demo data: `npm run seed`
4. Start development server: `npm run dev`

## Commands

- `npm run build` - compile TypeScript
- `npm test` - run automated tests
- `npm start` - run compiled server
- `npm run seed` - seed billers and loan products; also creates the initial administrator if `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set in `.env`

## Admin console

To create the first admin account, set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and an unused `ADMIN_PHONE` in `backend/.env`, then run `npm run seed` from this folder. The seed script creates the account only if that email does not already exist. Sign in with those credentials in the frontend and visit `/admin` to review users, loan applications, reports, audit logs, and support tickets. Admin support actions can update ticket status and add a response.

The API is available under `/api/v1`. Health check: `GET /health`.

The required profile setup encrypts the NIN with `PROFILE_DATA_SECRET`; keep this key private and back it up securely. Losing or rotating it prevents recovery of NIN ciphertext already stored. Profile photos are limited to 2 MB and stored with the account profile.

OpenAPI metadata is in `openapi.json` and a starter Postman collection is in `postman.collection.json`.
