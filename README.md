# MP's Institute of Physics landing page

A static landing page with one Vercel serverless function (`api/book-call.js`) that saves callback requests to Google Sheets.

- Live: https://mps-physics-landing.vercel.app
- Deploys: every push to `main` deploys to Vercel automatically.
- Form backend: set `GOOGLE_SCRIPT_WEBAPP_URL` (and optionally `GOOGLE_SPREADSHEET_ID`) in Vercel → Settings → Environment Variables.
- See `CHANGES-SEO-CRO.md` for the December 2026 SEO, conversion and performance changes and the placeholders still to fill in.
