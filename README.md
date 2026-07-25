# CHATTAR PATTAR — Operations Dashboard

A premium, real-time operations dashboard for the **CHATTAR PATTAR** khakhra brand.
Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase · Recharts · Framer Motion**.

Orders, customers, inventory, deliveries, sales, payments, analytics, a leaderboard,
a daily planner and settings — all in a glassmorphism dark UI that works on laptop,
tablet and phone, and **syncs live across every device** through Supabase realtime.

---

## ✨ What's inside

- **Auto-everything orders** — enter a flavour + quantity and the invoice is priced
  automatically using the repeating 3-bundle cycle (₹220 / ₹400 / ₹600 …). Inventory,
  sales and analytics all update themselves. No manual maths.
- **Live order timers** that turn yellow at 2 h, orange at 6 h and red at 12 h.
- **Customer CRM** with lifetime value, favourite flavour, average spend, referrals and
  one-tap WhatsApp.
- **Inventory** with opening / manufactured / damaged / sold / remaining, low-stock
  alerts, projected days-left and batch + expiry tracking.
- **Deliveries** with route-by-area planning, executive assignment and performance.
- **Sales & Analytics** — revenue by day/week/month/year, by flavour, area and class;
  customer growth; repeat vs one-time; top buyers.
- **Payments** — outstanding balances, cash/UPI split, one-click mark-paid and WhatsApp
  reminders.
- **Leaderboard**, **Daily Planner** with targets + progress rings, and a full
  **Settings** area (pricing, flavours, staff, coupons, team roles, backup/restore).
- **AI Insights** — automatic, plain-English observations and recommendations from your
  live data.
- **PWA** — installable on laptop and phone. **Global search** (⌘K), **CSV export**,
  **undo delete**, **quick-add** and **keyboard shortcuts** (`o` new order, `c` new
  customer).

---

## 🚀 Setup (about 10 minutes)

### 1. Create a Supabase project
1. Go to <https://supabase.com/dashboard> and create a free project.
2. Wait for it to finish provisioning.

### 2. Create the database
1. In your project, open **SQL Editor → New query**.
2. Open `supabase/schema.sql` from this repo, copy **everything**, paste it in, and
   click **Run**.
3. This creates all tables, the auto-pricing / auto-inventory logic, security rules,
   realtime, and seeds your 8 flavours + default bundle prices. (It adds **no**
   customers or orders — you start with a clean slate.)

### 3. Add your keys
1. In Supabase go to **Project Settings → API**.
2. Copy the **Project URL** and the **anon public** key.
3. In this project, copy `.env.example` to `.env.local` and paste them in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

### 4. Run it
```bash
npm install
npm run dev
```
Open <http://localhost:3000>. You'll be asked to create an account (the first person
to sign up becomes an **admin**). That's it — start adding orders.

> **Email confirmation:** by default Supabase may email a confirmation link. To sign in
> instantly while testing, go to **Authentication → Providers → Email** and turn
> **"Confirm email"** off.

---

## ☁️ Deploy (so laptop + phone share the same data)

The easiest host is **Vercel**:
1. Push this project to a GitHub repo.
2. Import it at <https://vercel.com/new>.
3. Add the same two environment variables (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in the Vercel project settings.
4. Deploy. Open the URL on any device, sign in, and everything syncs in real time.

On your phone, use the browser's **"Add to Home Screen"** to install it like an app.

---

## 🧠 How the pricing works

Quantity maps to the repeating 3-bundle cycle. With defaults ₹220 / ₹400 / ₹600:

| Packets | Price | Breakdown |
|--------:|------:|-----------|
| 1 | ₹220 | Bundle 1 |
| 2 | ₹400 | Bundle 2 |
| 3 | ₹600 | Bundle 3 |
| 4 | ₹820 | ₹600 + ₹220 |
| 5 | ₹1000 | ₹600 + ₹400 |
| 6 | ₹1200 | ₹600 + ₹600 |

Change the three bundle prices anytime in **Settings → Bundle Pricing**; every new
invoice uses the new values (the same formula lives in the database, so prices are
always authoritative).

---

## 🗂 Project structure

```
supabase/schema.sql          # One-shot database setup (run in Supabase SQL editor)
src/
  app/
    (dashboard)/              # Authenticated app: dashboard, orders, customers, …
    login/                    # Auth screen
    layout.tsx                # Root layout + fonts + PWA
  components/
    ui/                       # Buttons, cards, inputs, modal, toasts, charts primitives
    layout/                   # Sidebar, topbar, app shell, global search
    charts/                   # Recharts wrappers (area/bar/line/donut)
    dashboard/                # KPI cards, AI insights, recent orders
    orders/ customers/        # Reusable forms + order timer
    providers/                # App-data + toast + realtime providers
  lib/
    supabase/                 # Browser + server clients, auth middleware
    pricing.ts                # Bundle pricing engine (mirrors SQL)
    insights.ts               # AI insights engine
    queries.ts utils.ts csv.ts nav.ts
```

## 🔐 Roles & security

Row Level Security is on for every table. Out of the box, any signed-in user has full
access (it's a single-business internal tool). Team members appear in
**Settings → Team & Roles** where you can mark them admin / sales / delivery. To enforce
role-specific permissions at the database level, tighten the policies in `schema.sql`
(there's a note there showing where).

## 🧩 Future-ready

New flavours, delivery staff, coupons and pricing are all editable in-app with no code
changes. Adding a flavour automatically creates its inventory row. The architecture
(typed models, derived views, reusable components) is built to extend to multiple
campuses or product lines.

---

Built for CHATTAR PATTAR. Enjoy the khakhra empire. 🌶️
