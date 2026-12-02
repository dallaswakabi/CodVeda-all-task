# Real-Time Chat & Notifications

A starter application using React, Express, Socket.IO, MongoDB/Mongoose, and JWT authentication in HTTP-only cookies.

## Features
- Register/login with bcrypt and JWT cookie authentication
- Authenticated Socket.IO connections
- Private user rooms (`user:<userId>`)
- Private messages persisted in MongoDB
- User-specific real-time notifications
- Chat history and notification history REST endpoints
- Online/offline presence and typing indicators
- Basic responsive React UI

## Requirements
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

## 1. Backend setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGO_URI` and a long random `JWT_SECRET` in `backend/.env`.

## 2. Frontend setup
In another terminal:
```bash
cd frontend
npm install
npm start
```
The React app runs on `http://localhost:3000`; the API/socket server runs on `http://localhost:5000`.

## API endpoints
- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/users` — authenticated user directory (excludes current user)
- `GET /api/messages/:userId` — conversation history
- `GET /api/notifications` — current user's notifications
- `PATCH /api/notifications/:id/read`

## Socket.IO events

Client -> server:
- `message:send` `{ receiverId, text }`
- `typing:start` `{ receiverId }`
- `typing:stop` `{ receiverId }`

Server -> client:
- `message:new` message object (sent to sender and receiver rooms)
- `notification:new` notification object (recipient only)
- `user:online` `{ userId }`
- `user:offline` `{ userId }`
- `presence:initial` `{ onlineUserIds: [] }`
- `typing:start` `{ userId }`
- `typing:stop` `{ userId }`
- `socket:error` `{ message }`

## Security notes
- Socket connections authenticate using the JWT in the HTTP-only `token` cookie.
- Never trust a client-supplied sender ID; the server uses the authenticated socket user.
- Validate recipient IDs and message content on the server.
- For production, use HTTPS (`secure: true`), an explicit production frontend origin, rate limiting, input validation, and a shared Socket.IO adapter (such as Redis) when running multiple server instances.
- `sameSite: "lax"` is suitable for the local same-site setup shown here. Cross-site deployments may require `sameSite: "none"` and `secure: true`, plus appropriate CSRF protections.
