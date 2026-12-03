# CS Production — website

Responsive website for **CS Production**, a creative content agency, built from the
Superdesign mock-up in [`design/cs-production-superdesign.html`](design/cs-production-superdesign.html).

One codebase, two modes:

| | **Demo mode** (default) | **Production mode** |
|---|---|---|
| Hosting | GitHub Pages (static) | Hostinger (static site + PHP + MariaDB) |
| Reviews & videos | sample data in `src/data/demo/`, clearly labelled | MariaDB via PHP API |
| Contact form | validates, then says honestly that nothing was sent (offers a pre-filled e-mail instead) | saved to MariaDB, optional e-mail notification |
| Admin | mock login + mock dashboard, labelled "demo", resets on reload | real login (password hashes, server sessions, CSRF) |
| Build | `npm run build` → `dist/` | `npm run build:hostinger` → `dist-hostinger/` |

Switching mode is a build setting only; no code changes are needed.

## Tech stack

Vite 5 · React 18 · TypeScript · Tailwind CSS 3 · lucide-react icons. No router or
state library: the admin area uses hash routes (`#/admin`), which work on any static host.
Backend: plain PHP 8.1+ with PDO (see [`backend/README.md`](backend/README.md)).

## Project structure

```
src/
  config/
    environment.ts     demo vs production, API URL (build-time, public values only)
    site.ts            all static website text: services, case studies, team, contact details
  services/            the ONLY layer that knows where data comes from
    api.ts             fetch wrapper for the PHP API (JSON envelope, CSRF header, errors)
    contactService.ts  reviewService.ts  videoService.ts  authService.ts
    demoStore.ts       in-memory store used in demo mode
    types.ts
  data/demo/           sample reviews, videos and enquiries (demo mode only)
  components/
    site/              public website sections + contact popup
    admin/             login screen and dashboard (lazy-loaded, separate bundle)
    ui/                Button, form fields, Modal, Stars, DemoBadge
  lib/                 validation, YouTube URL parsing, small hooks
backend/               PHP API, SQL migrations, .htaccess (deploy to Hostinger only)
design/                original Superdesign export (reference)
.github/workflows/     GitHub Pages deployment
```

Components never import demo data or call `fetch` directly; they use `src/services/*`.
A production build contains no demo data or demo login (checked during testing).

## Local development

```bash
npm install
npm run dev            # http://localhost:5173 (demo mode)
npm run build          # demo build in dist/
npm run preview        # serve dist/ locally
```

## Configuration (environment variables)

All `VITE_*` variables are compiled into the public JavaScript. **Never put passwords,
API keys or database details in them.** See [`.env.example`](.env.example).

| Variable | Default | Meaning |
|---|---|---|
| `VITE_APP_MODE` | `demo` | `demo` or `production` |
| `VITE_API_BASE_URL` | `/backend/api` | URL of the PHP API (production mode) |
| `VITE_DEMO_CONTACT_ENDPOINT` | empty | Optional, demo mode only: a form service URL (e.g. Formspree) that accepts JSON. When set, demo enquiries are really delivered there and visitors are told so. |

`.env.hostinger` holds the production values used by `npm run build:hostinger`.

---

## Deploying the demo to GitHub Pages

1. Create a GitHub repository (for example `CSP_website`) and push this project to the
   `main` branch:
   ```bash
   git init
   git add .
   git commit -m "CS Production website"
   git branch -M main
   git remote add origin https://github.com/<your-account>/<repo>.git
   git push -u origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)
   builds the demo and publishes it on every push to `main` (or run it manually from the
   **Actions** tab).
4. The site appears at `https://<your-account>.github.io/<repo>/`.
   - Admin demo: `https://<your-account>.github.io/<repo>/#/admin`
     (demo login `demo@example.com` / `demo-only`, shown on the login screen).

No base-path setting is needed: the build uses relative asset paths and hash routes, so
it works under any repository name. PHP is never executed on GitHub Pages; in demo mode
the site makes no API calls at all.

*Optional:* to let the demo contact form really deliver messages, create a form at a
service such as Formspree and add its endpoint as a repository variable named
`VITE_DEMO_CONTACT_ENDPOINT` (**Settings → Secrets and variables → Actions → Variables**).

## Deploying to Hostinger (production)

Do the **backend** first (database, API, admin account): follow
[`backend/README.md`](backend/README.md), sections 1–7. Then the frontend:

1. Build the production frontend on your computer:
   ```bash
   npm run build:hostinger
   ```
   This uses `.env.hostinger` (`VITE_APP_MODE=production`, `VITE_API_BASE_URL=/backend/api`).
2. Upload the **contents** of `dist-hostinger/` (not the folder itself) into `public_html/`
   with hPanel File Manager or FTP. Keep the `public_html/backend/` folder from the backend
   steps.
3. Final layout on the server:
   ```
   /home/<user>/domains/<domain>/
     csp-config.php            private config (outside the web root)
     public_html/
       index.html, assets/, images/, favicon.svg    <- from dist-hostinger/
       backend/                                     <- from backend/
   ```
4. Visit `https://<domain>/`: the demo banner must be gone, and reviews and videos come
   from the database (sections stay hidden until you publish at least one item).
5. Log in at `https://<domain>/#/admin` with the account created in the backend steps.

If the API must live on another domain, set `VITE_API_BASE_URL` to its full URL before
building and follow "Cross-origin frontend" in the backend README.

---

## Features

- Public site following the CS Production design: hero, five services with detail popups,
  case studies, full-portfolio popup, YouTube videos, client reviews with star ratings,
  team, footer with contact details.
- Responsive layout with a mobile menu (the mock-up had none), keyboard-accessible popups
  (focus trap, Escape, focus return), skip link, labelled form fields with announced errors,
  reduced-motion support.
- YouTube: thumbnails load first; the privacy-enhanced player (youtube-nocookie.com) loads on
  click. Any normal, short, Shorts or embed URL is accepted and normalised.
- Contact form: full name, email, phone, service interest, message; client and server
  validation; double-submit protection; honeypot, minimum-fill-time and rate-limit spam
  protection; "Enquire about …" buttons pre-select the service.
- Admin: subtle footer link, login with show/hide password, dashboard with total / new
  enquiries, total reviews and total videos; enquiry status workflow (new → contacted →
  closed) with filter; add / edit / delete / publish reviews and videos; session-expiry
  handling.

## Content that still needs the client's input

These come from the mock-up and are marked `TODO` in [`src/config/site.ts`](src/config/site.ts):

- Contact e-mail (`hello@csproduction.studio`) and WhatsApp number (`+1 (555) 123-DRAW` is
  not a real number, so it is shown without a link).
- Instagram, LinkedIn and X links (icons are hidden until a URL is set).
- Hero photo (`public/images/hero-studio.svg` is a placeholder illustration), team photos,
  portfolio thumbnails.
- Case-study figures and team names are mock-up content: confirm or replace before launch.
- Real reviews and videos are added in the admin dashboard once the site runs on Hostinger.
