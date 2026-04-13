# Mini EMR and Patient Portal

MERN exercise implementing:

- `\"/\"` patient portal login and dashboard
- `\"/admin\"` mini-EMR with patient, appointment, and prescription management
- MongoDB-backed data model seeded from the provided `data.json`

## Stack

- React + Vite
- Express
- MongoDB + Mongoose

## Run locally (from patient-management folder)

1. Install dependencies: `npm install`
2. Copy `server/.env.example` to `server/.env` (if exists, else create with MONGO_URI)
3. Set `MONGO_URI` to a running MongoDB instance
4. Seed data: `npm run seed`
5. Start both apps: `npm run dev`

Client runs on `http://localhost:5173`
Server runs on `http://localhost:5000`

## Sample login

- `mark@some-email-provider.net` / `Password123!`
- `lisa@some-email-provider.net` / `Password123!`

