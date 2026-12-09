# RMT Logistics Services

| Folder | What it is |
| --- | --- |
| [`frontend/`](frontend) | The website (React + Vite). See [frontend/README.md](frontend/README.md). |
| [`backend/`](backend) | The API for jobs, job applications and the contact form (Express + MongoDB Atlas). See [backend/README.md](backend/README.md). |

## Run both locally

```bash
# terminal 1 (first time: cp .env.example .env, then fill in MONGODB_URI and JWT_SECRET,
#  and run: npm run create-admin -- admin)
cd backend && npm install && npm run dev

# terminal 2
cd frontend && echo "VITE_API_URL=http://localhost:4000" > .env.local && npm install && npm run dev
```

Open http://localhost:5173.
