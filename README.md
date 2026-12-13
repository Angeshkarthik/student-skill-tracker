# SkillTrack — Student Edition

A MERN student development dashboard for tracking skills, study goals, placement applications, analytics, and achievements.

## Stack

- Frontend: React + Vite, Recharts, Lucide icons
- Backend: Node.js + Express
- Database: MongoDB with Mongoose
- Authentication: JWT + password hashing

## Run locally

### 1. Configure the backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and add your own MongoDB URI and a strong random JWT secret. Never commit `.env`.

Start the API using your existing server entry point:

```bash
node server.js
```

The API defaults to port `5000` if your environment or hosting setup configures it accordingly.

### 2. Configure the frontend

In another terminal:

```bash
cd frontend
npm install
```

Optionally copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_API_URL` to your API base URL. If omitted, the frontend uses `http://localhost:5000`.

Start the development server:

```bash
npm run dev
```

Run checks with:

```bash
npm run lint
npm run build
```

## Notes

- The redesign preserves the existing component-based feature views, API paths, JWT header behavior, and MongoDB-backed workflows.
- The sidebar is always dark; the main workspace follows the light/dark appearance setting.
- Keep all real credentials out of source control. Rotate any credentials that may have been included in an archive shared outside your trusted environment.
