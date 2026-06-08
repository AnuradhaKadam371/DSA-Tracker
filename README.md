# DSA Revision Tracker

A full-stack MERN application for tracking Data Structures & Algorithms problems with spaced-repetition revision scheduling, streak tracking, analytics, leaderboard, and admin panel.

## Features

- JWT authentication with access + refresh tokens (httpOnly cookie)
- Email verification & password reset
- Spaced repetition scheduling (Day 1, 3, 7, 15, 30, 60)
- Dashboard with stats, quick-add, readiness score
- Problem management with rich text notes & code snippets
- Today's revisions with review modal
- GitHub-style activity heatmap
- Public leaderboard
- Admin panel with user management
- Dark/light theme with accent color customization

## Tech Stack

**Frontend:** React (Vite), Tailwind CSS, Zustand, TanStack Query, Recharts, Framer Motion, React Quill

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Nodemailer

## Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Local Setup

### 1. Clone and install

```bash
cd "DSA Tracker"
npm run install:all
```

### 2. Configure environment

**Server** (`server/.env`):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/dsa-tracker
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Client** (`client/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed admin user (optional)

```bash
npm run seed
# Default: admin@dsa-tracker.com / Admin@123
```

Or via API (only works if no admin exists):

```bash
curl -X POST http://localhost:5000/api/admin/seed \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dsa-tracker.com","password":"Admin@123","username":"admin"}'
```

### 4. Run development servers

Terminal 1 — API:
```bash
npm run dev:server
```

Terminal 2 — Frontend:
```bash
npm run dev:client
```

Open [http://localhost:5173](http://localhost:5173)

> **Note:** In development without email configured, new users are auto-verified so you can log in immediately.

## Deployment

### Frontend (Vercel)

1. Import the `client/` directory to Vercel
2. Set environment variable: `VITE_API_URL=https://your-api-url.com/api`
3. Deploy

### Backend (Render)

1. Create a Web Service pointing to `server/`
2. Set environment variables from `server/.env.example`
3. Use MongoDB Atlas connection string for `MONGO_URI`
4. Set `CLIENT_URL` to your Vercel frontend URL
5. Deploy

### MongoDB Atlas

1. Create a free cluster at mongodb.com/atlas
2. Create a database user and whitelist your IP (or `0.0.0.0/0` for cloud deploys)
3. Copy the connection string to `MONGO_URI`

## API Overview

| Route | Description |
|-------|-------------|
| `POST /api/auth/register` | Register new user |
| `POST /api/auth/login` | Login |
| `GET /api/problems` | List user problems |
| `POST /api/problems` | Add problem |
| `GET /api/problems/today` | Today's due revisions |
| `POST /api/problems/:id/revise` | Mark revision complete |
| `GET /api/analytics/heatmap` | 365-day activity heatmap |
| `GET /api/leaderboard` | Top 50 users |
| `GET /api/admin/*` | Admin routes (admin role required) |

## Project Structure

```
dsa-tracker/
├── client/          # React frontend (Vite)
├── server/          # Express API
├── package.json     # Root scripts
└── README.md
```

## License

MIT
