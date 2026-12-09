# RMT Logistics Services website

React + Vite + React Router. Font: Poppins.

## Run it

```bash
cd frontend
npm install
npm run dev      # local site at http://localhost:5173
npm run build    # production build in /dist
```

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/about` | About Us |
| `/services` | Services overview |
| `/services/manpower-outsourcing` | Manpower Outsourcing |
| `/services/recruitment-and-deployment` | Recruitment & Deployment |
| `/services/workforce-management` | Workforce Management |
| `/services/scalable-workforce-solutions` | Scalable Workforce Solutions |
| `/careers` | Careers (job list comes from the backend) |
| `/news` | News & Updates (posts come from the backend) |
| `/news/:slug` | News article |
| `/employers` | For Employers |
| `/faq` | FAQ |
| `/contact` | Contact |

The Services menu item opens a dropdown with the four service pages.

## Edit the content

All text (services, FAQ, contact details, values) is in `src/data/content.js`.
Colors and fonts are in `src/styles.css` (see the `:root` block).
The logo is `src/assets/rmt-logo.png`. Replace it with a transparent PNG or SVG when you have one.

## Backend connection

Set `VITE_API_URL` to the backend URL (in `.env.local` for local work, or in your hosting settings, for example Vercel).
The backend lives in [`../backend`](../backend).

- Careers loads jobs from `GET {VITE_API_URL}/api/jobs`, and "Apply for this role" opens a form that sends `POST /api/applications`. Without the backend it shows a built-in list and the button goes to the Contact page.
- News & Updates loads posts from `GET {VITE_API_URL}/api/news` (see `src/data/news.js`). Posts are written in the admin page's News tab. Without the backend it shows the built-in articles in `src/data/newsData.js`.
- The Contact form sends `POST {VITE_API_URL}/api/contact` with `{ name, contact, message }`. Without the backend it only shows a "preview" message and sends nothing.

## Admin page

`/admin` has a Dashboard (application stats and charts) plus tabs for managing applications, jobs, News & Updates posts and contact messages. It is not linked anywhere:
**triple-click the footer logo** to open it (a single click still goes Home). Log in with an admin account
made with `npm run create-admin` in the backend. Closing the tab logs you out; sessions also end after 12 hours.

## Deploy

On Vercel, set the project's **Root Directory** to `frontend`. `vercel.json` sends every route to `index.html` so direct links like `/about` do not 404.

## Still to add

- Approved testimonials (placeholders on Home)
- Client logos for SPX Express and Lazada, after approval
- Leadership names and photos, after approval
