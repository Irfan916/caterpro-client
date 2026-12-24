# CaterPro — Client

**Live URL:** _coming soon (Vercel deployment placeholder)_

CaterPro is a catering service management platform for Bangladesh:
hosts browse fixed-price-per-person catering packages (wedding,
corporate, birthday, outdoor, family gatherings), send a booking
request, track the event step by step, and **pay only after the event
is completed**. Catering managers publish packages with embedded
menus, accept/reject requests, run events through
preparation → in-progress → completed, and watch revenue charts.
Admins manage managers, customers/roles, packages, categories,
bookings and transactions. A floating **CaterPro Assistant** (Gemini,
server-side) recommends real packages from a plain-language request
like "Birthday for 80 guests, budget 40,000 BDT".

> Biye, birthday, or office lunch — we cook, you take the credit.

## Key features

- 3 roles (customer / manager / admin) with role-guarded dashboards;
  registration always creates a customer — only an admin can promote.
- Fixed price per person, server-calculated totals, pay-after-completion
  via Stripe Checkout (idempotent verification).
- Server-side search / category / price-range / sort / pagination.
- Package details with printed-menu layout and embedded menu items.
- AI assistant chat widget grounded in real packages (key stays server-side).
- Manager & admin analytics with Recharts (monthly revenue, status
  distribution, popular packages, bookings per manager).
- Favorites, reviews after completed+paid bookings, imgbb uploads with
  URL fallback, toasts, confirmation dialogs, skeletons, empty states.

## Tech / npm packages

Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS 4 +
daisyUI, BetterAuth (email/password + Google, MongoDB adapter, JWT
plugin for the Express API), framer-motion, recharts, react-icons,
react-toastify, mongodb, server-only. Fonts: DM Serif Display,
Work Sans, Caveat (via `next/font/google`).

## Demo accounts

Register these on the site first, then run the server bootstrap seed
(see server README) to promote them:

| Role     | Email                    |
| -------- | ------------------------ |
| Admin    | `admin@caterpro.demo`    |
| Manager  | `manager@caterpro.demo`  |
| Customer | `customer@caterpro.demo` |

Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC.
Payment is only possible on a **completed** booking.

## Environment variables

Copy `.env.example` to `.env.local`:

- `MONGODB_URI` — MongoDB connection string (same DB as the server)
- `BETTER_AUTH_SECRET` — long random secret
- `BETTER_AUTH_URL` — this client's origin (JWT issuer/audience)
- `NEXT_PUBLIC_API_URL` — Express server origin
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — optional Google sign-in
  (also set `NEXT_PUBLIC_GOOGLE_ENABLED=true` to show the button)
- `NEXT_PUBLIC_IMGBB_API_KEY` — optional image uploads (URL fallback otherwise)

The Gemini API key lives **only** on the server (`GEMINI_API_KEY`);
the client talks to `POST /api/ai/assistant` through a Next.js route
handler proxy, so no AI key ever reaches the browser.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```
