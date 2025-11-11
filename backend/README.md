# Backend (Express)

Quickstart:

1. Copy `.env.example` -> `.env` and edit values (MONGO_URI, FACE_API_URL)
2. Install deps: `npm install`
3. Start: `npm run dev` (requires nodemon) or `npm start`

Endpoints:
- POST /auth/voter/start { voterId }
- POST /verify-face (multipart: voterId + image) -> proxies to face microservice

This is a minimal scaffold. Expand with Mongoose models, JWT auth, and admin endpoints as needed.
