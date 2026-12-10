# RMT Logistics Services: backend

Node + Express API with MongoDB Atlas (via Mongoose). Requires Node 22.9 or newer.

## Run it

```bash
cd backend
cp .env.example .env    # then set MONGODB_URI and JWT_SECRET
npm install
npm run dev             # http://localhost:4000, restarts on file changes
```

On first start, empty collections get starter content:
- `jobs`: the six roles that used to be hard-coded on the Careers page. `npm run seed` deletes all jobs and puts those six back.
- `posts`: the three News articles that used to be hard-coded, with their cover photos (`src/scripts/seed-news.json` and `seed-images/`). `npm run seed:news` deletes all posts and images and puts those three back.

Create an admin account (also resets the password if the account exists; asks for the password, hidden):

```bash
npm run create-admin -- admin
```

Then in `frontend/.env.local`:

```
VITE_API_URL=http://localhost:4000
```

## Folder structure

```
src/
├── server.js          Starts everything: connect to MongoDB, add starter jobs and news, listen
├── app.js             Express app: middleware and which route file handles which URL
├── config.js          Reads .env settings in one place
├── db.js              MongoDB connection
├── models/            Data shapes: Job, Application, Message, Admin, Post, PostImage
├── routes/            Public URLs: jobs, applications, contact, news, auth (login)
│   └── admin/         Login-only URLs: stats, jobs, applications, messages, news
├── middleware/        Login check, rate limits, error responses
├── lib/               Helpers: input validation, password hashing, PH-time dates, news posts
└── scripts/           seed.js (starter jobs), seed-news.js (starter posts), create-admin.js
```

To add a new feature: a model in `models/`, a route file in `routes/` (or `routes/admin/` if it needs login), then one `app.use(...)` line in `app.js` (or `routes/admin/index.js`).

## Settings (`.env`)

| Name | What it does |
| --- | --- |
| `PORT` | Port to listen on (default 4000) |
| `JWT_SECRET` | Long random secret that signs admin login sessions (12 hours). Changing it logs everyone out. |
| `CORS_ORIGIN` | Frontend address(es) allowed to call the API, comma-separated |
| `RESEND_API_KEY` | Optional. Resend key; when set, each Contact form message is also emailed to `MAIL_TO` |
| `MAIL_FROM` | Sender, default `RMT Website <onboarding@resend.dev>`. Use an address on a domain verified in Resend |
| `SITE_URL` | Optional. Live website address for links and the logo in emails. Default `https://rmtlogisticsservices.com` |
| `MAIL_TO` | Inbox(es) for Contact alerts, comma-separated. No emails are sent if this is empty |
| `MONGODB_URI` | Atlas connection string (Atlas: Connect > Drivers) |
| `MONGODB_DB` | Database name inside the cluster (default `rmt`) |

## Endpoints

### Public

| Method | Path | Body / notes |
| --- | --- | --- |
| GET | `/api/health` | `{ ok: true, db: "connected" }` |
| GET | `/api/jobs` | Open jobs, newest first |
| GET | `/api/jobs/:id` | One open job |
| POST | `/api/applications` | `{ name, contact, jobId?, location?, message? }` (the Careers apply form). Max 10 per IP per hour. |
| POST | `/api/contact` | `{ name, contact, message }` (the Contact page). Max 10 per IP per hour. |
| GET | `/api/news` | Published posts, newest date first |
| GET | `/api/news/:slug` | One published post |
| GET | `/api/news/images/:id` | A cover image (cached by browsers for a year) |

### Login

| Method | Path | Body / notes |
| --- | --- | --- |
| POST | `/api/auth/login` | `{ username, password }` → `{ token, expiresAt, username }`. 5 wrong tries locks that IP out for 15 minutes. |
| GET | `/api/auth/me` | Checks a token is still valid |

### Admin (header `Authorization: Bearer <token from login>`)

| Method | Path | Body / notes |
| --- | --- | --- |
| GET | `/api/admin/stats` | Dashboard numbers: application totals (all, today, last 7 days vs the 7 before), by status, by job, by location, per day for 30 days; open/closed jobs; messages |
| GET | `/api/admin/jobs` | All jobs, including closed |
| POST | `/api/admin/jobs` | `{ title, desc, location, categories: [], isOpen? }` |
| PATCH | `/api/admin/jobs/:id` | Any of the fields above. `{ "isOpen": false }` hides a job from the site. |
| DELETE | `/api/admin/jobs/:id` | Deletes the job |
| GET | `/api/admin/applications` | Newest first. Filters: `?status=hired`, `?job=<jobId>`, `?limit=6` |
| PATCH | `/api/admin/applications/:id` | `{ status: "new" \| "contacted" \| "hired" \| "rejected" }` |
| DELETE | `/api/admin/applications/:id` | Deletes the application |
| GET | `/api/admin/messages` | Contact form messages |
| DELETE | `/api/admin/messages/:id` | Deletes the message |
| GET | `/api/admin/news` | All posts, drafts included |
| POST | `/api/admin/news` | `{ title, tag, publishedAt: "2026-11-15", excerpt, lead?, intro?, sections?: [{ heading, text }], image?: <imageId>, isPublished? }`. `tag` is one of Company Event, Team Activity, Company Update, Insight. The link (`slug`) is made from the title and never changes. |
| PATCH | `/api/admin/news/:id` | Any of the fields above. `{ "isPublished": false }` turns a post into a draft (hidden from the site). |
| DELETE | `/api/admin/news/:id` | Deletes the post and its cover image |
| POST | `/api/admin/news/images` | Upload a cover image: the file itself as the body, `Content-Type: image/jpeg`, `image/png` or `image/webp`, max 3 MB → `{ id, url }` |

The easiest way to use these is the admin page on the website (`/admin`, see the frontend README).
Days and "today" are counted in Philippine time.
Job categories and locations come from `JOB_CATEGORIES` / `JOB_LOCATIONS` in `frontend/src/data/content.js`.

IDs are MongoDB ObjectIds (text like `"6751f0c2..."`).

News cover images are stored in MongoDB (`postimages` collection), so there is no separate file host to set up. The admin page shrinks photos to 1600px wide before uploading, so each is a few hundred KB. Uploaded images that no post uses are cleaned up after a day.

## Deploying

Any Node host works (Render, Railway, etc.). Set the same variables as `.env` in the host's settings, with `CORS_ORIGIN` set to the live frontend address.
In Atlas, **Network Access** must allow the host's IP (or `0.0.0.0/0`).
