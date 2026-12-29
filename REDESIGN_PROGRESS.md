# REDESIGN_PROGRESS.md — TheWeddingSpace (TWS2)

> **Figma Source of Truth:** `WeddingSpace-UX` (`QZh3owpkWjOSnP1RAqmNAq`)
> **Branch:** `main` (clean working tree prior to redesign)
> **Last Updated:** 2026-12-29

---

## 1. Repository Architecture Summary

- **Framework:** Next.js `16.3.8` (App Router) + React `19.2.8` + TypeScript `5`
- **Styling:** Tailwind CSS `v4` (`@tailwindcss/postcss`, `tw-animate-css`, `shadcn` v4 / `@base-ui/react`)
- **Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with Row Level Security (RLS)
- **Payments:** Razorpay (`razorpay` Node SDK + client checkout script)
- **State Management:** Zustand (`src/store/bookingStore.ts`, persisted in `sessionStorage`)
- **Forms / Validation:** `react-hook-form`, `zod`
- **Charts / Icons / Toasts:** `recharts`, `lucide-react`, `sonner`

## 2. Backend & Database Protection Status

**ZERO changes made to backend, database schema, migrations, API routes, auth logic, or Razorpay integration:**
- `src/app/api/razorpay/create-order/route.ts` — UNTOUCHED
- `src/app/api/razorpay/verify/route.ts` — UNTOUCHED
- `src/app/api/razorpay/webhook/route.ts` — UNTOUCHED
- `src/lib/razorpay.ts` — UNTOUCHED
- `src/lib/supabase/*` — UNTOUCHED
- `src/middleware.ts` — UNTOUCHED
- `supabase/migrations/*` — UNTOUCHED
- `.env.local` / `.env.local.example` — UNTOUCHED

## 3. Figma Inspection Results

| Page | Node ID | Key Frames Mapped |
|---|---|---|
| Foundations | `0:1` | `7:1569` (Palette, Typography, Spacing, Radius, Grid) |
| Components | `7:1454` | `7:1644` (Controls), `7:1848` (Cards), `7:2278` (Calendar/Nav), `7:2862` (Feedback/Data), `25:3389` (Booking progress), `37:11813` (Mobile menu), `37:11871` (Sticky controls), `7:2861` (Footer Desktop `7:2789` / Mobile `7:2825`) |
| Public Site – Desktop | `7:1455` | Home (`25:1889`), Halls (`19:5398`), Hall detail (`19:5705`), Catering (`19:8113`), Decoration (`19:8357`), Photography (`19:10012`), About (`19:8057`), Contact (`19:8061`), Terms (`19:8065`), Privacy (`19:8069`), FAQ (`19:8073`), 404 (`19:8077`), Error (`19:8081`), Booking 1–4 (`25:3820`, `25:4081`, `25:4249`, `25:4424`), Confirmation (`25:5398`) |
| Public Site – Mobile | `7:1456` | Dedicated responsive layouts matching 390px mobile frames, mobile drawer menu, filter drawer, stacked booking summary |
| Customer Account | `7:1457` | Login (`19:3182`), Sign Up (`19:3186`), Forgot Password (`19:3190`), My Bookings (`19:3194`), Profile (`19:3202`), Saved venues (`19:3206`) |
| Admin Panel | `7:1458` | Dashboard (`19:3751`), Bookings (`19:3807`), Halls (`19:3919`), Add/Edit hall (`19:3975`/`19:4031`), Catering/Menu (`19:4143`/`19:4479`), Decoration (`19:4255`), Photography (`19:4367`), Payments (`19:4591`), Settings (`19:4815`), plus Customers/Availability/Enquiries views powered by existing tables |
| Prototype | `7:1459` | Interactive transitions, modals, drawers, tabs, booking step flow, gallery lightbox |

### Extracted Design Tokens (TWS2)
- **Display Font:** `Cormorant Garamond` (500/600) — h1 `56/64`, h2 `40/48`, venue `24/32`
- **Body Font:** `Inter` (400/500/600/700) — h3 `24/32`, body `16/26`, small `14/22`, eyebrow `12/18` (+1.5px tracking), caption `12/18`
- **Palette:**
  - Ivory BG: `#FAF7F2` | White Surface: `#FFFFFF` | Blush Accent: `#F6E6E1`
  - Primary Rose-Burgundy: `#9F2B4E` | Hover: `#861F3E`
  - Gold: `#C9A66B` | Gold Ink: `#856435`
  - Ink: `#1F2430` | Muted Ink: `#606875` | Muted: `#6B7280` | Border: `#E8E2DA`
  - Admin BG: `#F5F6F8` | Disabled: `#EEF0F3`
  - Success: `#3F7D5B` (`#EDF5EF`) | Warning: `#B7791F` (`#FFF4DF`) | Error: `#B42318` (`#FFF0ED`)

## 4. Implementation Status

- [x] Step 1: Repository Audit & Git Status
- [x] Step 2: Figma Inspection (all 7 pages + screenshots + tokens)
- [x] Step 3: Progress Plan (`REDESIGN_PROGRESS.md`)
- [x] Step 4: Foundations & Design System (`globals.css`, `layout.tsx`, `SiteShell`, `Navbar`, `Footer`, `StatusBadge`, `AvailabilityCalendar`, `HallCard`, `HallGallery`)
- [x] Step 5: Public Desktop & Mobile Website (`/`, `/halls`, `/halls/[id]`, `/catering`, `/decoration`, `/photography`, `/about`, `/contact`, `/terms`, `/privacy`, `/faq`, `not-found.tsx`, `error.tsx`)
- [x] Step 6: Customer Account & Booking Flows (`/login`, `/signup`, `/forgot-password`, `/dashboard`, `/book`, `/book/success`, `/book/failure`)
- [x] Step 7: Admin Portal (`/admin/*` — layout, dashboard w/ Recharts chart, halls, add/edit hall, bookings w/ status/filter/detail/CSV, availability, food/catering, decoration, photography, customers, payments, enquiries, settings)
- [x] Step 8: Production Build & Backend Preservation Verification

## 7. Build & QA Results

- **`npm run build`:** PASSED (exit code 0, Next.js 16.3.8 Turbopack, TypeScript passed cleanly, 35/35 routes generated in 2.5s).
- **Backend/API/DB/Razorpay Preservation (`git diff`):** ZERO changes to `src/app/api/**`, `src/lib/**`, `src/middleware.ts`, `supabase/**`, `.env.local*`, `package.json`, or `next.config.ts`.
- **Pre-existing Bug Fixed:** Replaced invalid Server Component `onClick={() => window.print()}` on `/book/success` with a client `PrintReceiptButton` component.
- **Responsive Design:** Implemented mobile navigation drawer, mobile filter bottom sheet on `/halls`, single-column stacked booking and hall-detail layouts, horizontal-scroll admin tables, and mobile sidebar drawer on `/admin/*`.
- **Remaining Manual / Live Environment Verification:** Live end-to-end Razorpay test-mode transaction, authenticated admin CRUD actions against live Supabase RLS policies, and visual browser walkthrough at desktop/mobile viewports were not executed against live production credentials during this session.

## 5. Route & Backend Integration Mapping

| Route | Existing Backend Dependency | Notes |
|---|---|---|
| `/` | Supabase `halls` (active, limit 3) | Redesign w/ Figma Hero, Search Bar, Featured Venues, Services, How It Works, Testimonials, Blush CTA |
| `/halls` | Supabase `halls` (active) | Interactive client filters (location, guests, budget, amenities, rating), Grid/List toggle, Sort, Mobile filter sheet |
| `/halls/[id]` | Supabase `halls`, `hall_blocked_dates` | Gallery + lightbox, amenities, sticky booking card with interactive availability calendar |
| `/catering` | Supabase `food_categories`, `food_items` | Veg/Non-Veg package cards & tabs, à-la-carte menu breakdown |
| `/decoration` | Supabase `decoration_packages` | Editorial package cards + detail modal/preview |
| `/photography` | Supabase `photography_packages` | Editorial package cards + duration badge + features |
| `/about`, `/contact` | Supabase `site_settings`, `contact_enquiries` (insert) | Dynamic settings & working contact form |
| `/terms`, `/privacy`, `/faq` | Static editorial | New routes linked from Figma Footer |
| `/login`, `/signup`, `/forgot-password` | Supabase Auth | Preserves `?redirect=` flow & session cookies |
| `/dashboard` | Supabase `bookings`, `halls`, `payments`, `profiles` | Tabs: Bookings (Upcoming/Past), Profile (update name/phone), Saved venues (localStorage-backed fallback since no saved_venues table exists) |
| `/book` | Supabase `halls`, `hall_blocked_dates`, `food_categories`, `food_items`, `decoration_packages`, `photography_packages`, `site_settings`, `bookings`, `booking_food_items`, `/api/razorpay/create-order`, `/api/razorpay/verify` | Preserves 100% of booking insert + Razorpay checkout + signature verification, redesigned as clean 4-step TWS2 wizard with menu customization prompt ("Do you need any menu customisation?") and sticky celebration summary |
| `/admin` | Supabase `bookings`, `halls`, `payments` | KPI cards, Recharts revenue bar chart, upcoming events, recent bookings |
| `/admin/halls`, `/new`, `/[id]/edit` | Supabase `halls`, Storage `hall-images` | Clean TWS2 tables, toggles, forms, ImageUploader |
| `/admin/bookings` | Supabase `bookings`, `halls`, `booking_food_items` | Search, status filter, detail drawer, status updates, CSV export |
| `/admin/food` | Supabase `food_items`, `food_categories` | Searchable table + Veg/Non-Veg filter + Add/Edit modal |
| `/admin/decoration`, `/admin/photography` | Supabase `decoration_packages`, `photography_packages` | Editorial cards + Add/Edit/Confirm-Delete modals |
| `/admin/payments` | Supabase `payments`, `bookings` | Transaction list, status badges, summary metrics |
| `/admin/settings` | Supabase `site_settings` | Preserves GST %, Advance %, Contact & Social settings |

## 6. Documented Limitations (Backend Untouched by Rule)

- **Saved Venues (`/dashboard`):** No `saved_venues` table exists in Supabase schema; implemented using client-side `localStorage` so it works seamlessly without modifying the database schema.
- **Pay Balance / Cancel Booking on `/dashboard`:** Existing Razorpay `create-order` endpoint always charges `advance_amount || total_amount` and there is no dedicated refund API endpoint. Cancel updates booking status only where permitted by RLS or guides user to contact support; documented transparently without altering backend APIs or RLS policies.
- **Admin Customers / Availability / Enquiries:** No `reviews`, `staff_roles`, or `activity_log` tables exist in the database. Existing `profiles`, `hall_blocked_dates`, and `contact_enquiries` tables can be read cleanly without schema changes.
