# Landing page fixes (12 Dec 2026)

## Search and social
- New title and meta description built around "Class 11 & 12 Physics classes in Ahmedabad".
- Set `lang="en-IN"` and added a canonical link, robots meta and theme colour.
- Added Open Graph and Twitter tags, plus a new 1200×630 share image (`assets/og-image.jpg`) made from a real classroom photo.
- Added JSON-LD structured data:
  - EducationalOrganization + LocalBusiness: name, address, phone, area served, Instagram and YouTube links
  - Mihir Patel as founder (Person)
  - WebPage
  - FAQPage with all 7 FAQs
- Linked `favicon.ico` and added an apple-touch-icon.
- Added `robots.txt` (allows everything except `/api/`) and `sitemap.xml`.
- `vercel.json`: `/assets/*` is now cached for 30 days.

## Copy and conversion
- H1: "Class 11 & 12 Physics in Ahmedabad That Builds Real *Clarity*". The design and the doodle are kept.
- Hero subheadline now names the boards, the exams, Mihir Sir's credentials and Shanti Mall, Thaltej.
- Every booking button now reads "Book My Free Counseling Call". The nav button reads "Book Free Call" and the mobile bar reads "Book Free Counseling Call".
- Reassurance line under the hero buttons and both forms: "Free · 5-min call, then a 25-min 1-on-1 session · No obligation".
- Section heading: "Inside MP's Institute of Physics, Thaltej — Science Beyond Borders". The tagline is kept and the location is added.
- Results eyebrow changed from "2022–2027" to "2022–2026". The two "2026-27" poster images now have neutral alt text ("latest batch").
- New FAQs: "What are the fees?" and "Where is MP's Institute of Physics located?". The last FAQ is now worded "after I book a call".
- Mobile sticky bar now has a Call button next to Book and WhatsApp.
- Phone fields: numeric keypad on mobile and phone autofill.

## Performance
- Large images now load as WebP:
  - 15.2 MB of JPG/PNG is now 1.9 MB
  - scorer posters 800px wide, AI images 1344px, classroom photo 1400px
  - original JPGs are kept in the folder
- Every image below the first screen is lazy-loaded with async decoding, and the hero image gets high fetch priority.
- Alumni videos no longer download on page load (`preload="none"`) and show poster frames from `assets/media/posters/`. They still play in the lightbox when tapped.
- Measured locally in Chrome, bytes downloaded at page load went from about 5.8 MB to about 0.45 MB (desktop).

## Tracking
- A GA4 snippet is in `<head>`, commented out. Paste your `G-…` ID and remove the comment markers to switch it on.
- `script.js` fires these events: `generate_lead` (form submitted, with form location, board and slot), `whatsapp_click` and `call_click`. Mark `generate_lead` as a key event in GA4.

## Left for you
1. **Own domain:** replace `https://mps-physics-landing.vercel.app` in `index.html`, `robots.txt` and `sitemap.xml`.
2. ~~GA4 ID~~ Done: G-DJ1BWHRB5N is live.
3. **Google Business Profile URL:** add it to the `sameAs` list in the JSON-LD.
4. **Result posters:** the GUJCET and Board posters (`scorer-9`, `scorer-10`) say "2026-27" inside the image. Re-export them with the year the exam was actually held.
5. **Address on posters:** the posters say "Ghatlodia" and use `mpphy284@gmail.com`, but the website says "Thaltej" and uses `mpinstitute1111@gmail.com`. Pick one address and one email and use them everywhere (site, Google Business Profile, posters, directories).
