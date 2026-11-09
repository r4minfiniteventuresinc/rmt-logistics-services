# RMT Logistics Services website

React + Vite + React Router. Font: Poppins.

## Run it

```bash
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
| `/job-seekers` | For Job Seekers |
| `/employers` | For Employers |
| `/faq` | FAQ |
| `/contact` | Contact |

The Services menu item opens a dropdown with the four service pages.

## Edit the content

All text (services, FAQ, contact details, values) is in `src/data/content.js`.
Colors and fonts are in `src/styles.css` (see the `:root` block).
The logo is `src/assets/rmt-logo.png`. Replace it with a transparent PNG or SVG when you have one.

## Contact form

The form sends `POST {VITE_API_URL}/api/contact` with `{ name, contact, message }`.
Set `VITE_API_URL` in your hosting settings (for example Vercel) to your backend URL.
Without it, the form only shows a "preview" message and sends nothing.

## Deploy

Works on Vercel as is. `vercel.json` sends every route to `index.html` so direct links like `/about` do not 404.

## Still to add

- Approved testimonials (placeholders on Home)
- Client logos for SPX Express and Lazada, after approval
- Leadership names and photos, after approval
