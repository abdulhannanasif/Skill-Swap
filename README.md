# SkillSwap Campus

**Tagline:** *Learn from Others, Teach What You Know.*

**SkillSwap Campus** is a full-stack peer-to-peer university learning marketplace and student community platform built with **React, TypeScript, Vite, Tailwind CSS, Supabase, and Cloudflare Pages**.

Every university student uses a single account to both **teach skills they know** and **learn skills from fellow students**, connect via accepted learning requests, chat privately in realtime, coordinate study sessions, and share knowledge inside the Campus Community.

---

## 1. Technology Stack

### Frontend
- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM** (with Cloudflare SPA routing via `wrangler.jsonc` / automatic Pages fallback)
- **TanStack Query** (caching, pagination, query invalidation)
- **React Hook Form + Zod** (strict schema validation)
- **Lucide React** (crisp UI icons)

### Backend (Supabase Free Plan)
- **Supabase Authentication** (Signup, Login, Session Persistence, Password Reset)
- **Supabase PostgreSQL Database** (17 normalized tables/projections, indexes, unique constraints, atomic `SECURITY DEFINER` RPC workflows)
- **Supabase Row Level Security (RLS)** (zero client trust for ownership, chat privacy, notifications, and admin actions)
- **Supabase Realtime** (scoped realtime chat messages & live notification badges)
- **Supabase Storage** (`profile-images`, `skill-images`, `community-images` with MIME & size validation)

### Hosting & Deployment
- **Cloudflare Pages** (Free Plan, GitHub integration, automatic `main` branch production deploys)
- **GitHub** (source control)

---

## 2. Project Folder Structure

```text
├── public/
│   ├── favicon.svg
│   └── avatars/                   # Local SVG avatars for seeded showcase profiles
├── wrangler.jsonc                 # Cloudflare Workers Static Assets SPA routing config
├── scripts/
│   └── seed-demo-accounts.mjs     # Optional CLI script using public signUp() for demo users
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql
│   │   ├── 0002_functions_and_triggers.sql
│   │   ├── 0003_rls_policies.sql
│   │   └── 0004_storage_buckets.sql
│   └── seed.sql                   # 12 categories, 6 showcase profiles, 15 skills, 6 posts
├── src/
│   ├── components/
│   │   ├── common/                # Logo, Avatar, Badge, Button, ConfirmDialog, ReportModal, SessionCoordinator
│   │   ├── community/             # PostCard, PostComments
│   │   ├── layout/                # Navbar, Footer, PublicLayout, DashboardLayout, AdminLayout, RouteGuards
│   │   ├── notifications/         # NotificationBell
│   │   └── skills/                # SkillCard
│   ├── context/                   # AuthContext, ToastContext
│   ├── hooks/                     # useDebounce, useNotifications
│   ├── lib/                       # supabase.ts, cn.ts
│   ├── pages/
│   │   ├── public/                # HomePage, ExploreSkillsPage, SkillDetailsPage, AboutPage, ContactPage, LegalPages, ErrorPages
│   │   ├── auth/                  # LoginPage, SignupPage, ForgotPasswordPage, ResetPasswordPage
│   │   ├── student/               # DashboardPage, ProfilePage, EditProfilePage, MySkillsPage, SkillFormPage, MyLearningPage, MyTeachingPage, RequestsPage, ConnectionsPage, MessagesPage, CommunityPage, NotificationsPage, SettingsPage
│   │   └── admin/                 # AdminDashboardPage, ManageStudentsPage, ManageSkillsPage, ManageRequestsPage, ManageCommunityPage, ManageReportsPage, ContactMessagesPage
│   ├── services/                  # Modular Supabase API, storage, chat, community, and admin services
│   ├── test/                      # Vitest + React Testing Library test suite
│   ├── types/                     # TypeScript database & domain types
│   └── utils/                     # Formatters and Zod validators
├── .env.example
├── package.json
└── vite.config.ts
```

---

## 3. Local Development Setup

### Prerequisites
- **Node.js** LTS (v20+ or v22+ recommended)
- **npm**
- A free **Supabase** project ([supabase.com](https://supabase.com))

### Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```
   Fill in your Supabase project credentials (found in **Supabase Dashboard -> Project Settings -> API**):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```
   > **Security Rule:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in `.env` or frontend code.

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Run tests, build, and preview:**
   ```bash
   npm test
   npm run build
   npm run preview
   ```

---

## 4. Supabase Setup Guide (Free Plan)

### Step A — Run Database Migrations & Seed Data
In your **Supabase Dashboard -> SQL Editor**, run the files in order:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_functions_and_triggers.sql`
3. `supabase/migrations/0003_rls_policies.sql`
4. `supabase/migrations/0004_storage_buckets.sql`
5. `supabase/seed.sql`

> **Note on Demo Data:** `seed.sql` does **not** write fake rows into `auth.users`. Instead, it seeds all 12 categories, 6 showcase student profiles (`is_demo = TRUE`), 15 sample skills, and 6 community posts so the site is immediately populated for presentations.

### Step B — Authentication URL Configuration
In **Supabase Dashboard -> Authentication -> URL Configuration**:
- **Site URL:** `https://your-site.pages.dev` (or `http://localhost:5173` during local dev)
- **Additional Redirect URLs:**
  - `http://localhost:5173/**`
  - `http://localhost:4173/**`
  - `https://your-site.pages.dev/**`
  - `https://*.your-site.pages.dev/**` (for Cloudflare preview branches)

Password reset flows automatically redirect to `${window.location.origin}/reset-password`.

> **Presentation Tip:** In **Authentication -> Providers -> Email**, if you want instant signup without waiting for email confirmation during a live class/hackathon presentation, toggle **Confirm email** OFF temporarily (re-enable it for public production!).

### Step C — Creating Interactive Demo Accounts
Option 1 (Live Presentation): Register **Ahmed** and **Sara** directly via the `/signup` page.

Option 2 (Automated CLI Script): With `.env` configured and email confirmation disabled for dev:
```bash
node scripts/seed-demo-accounts.mjs
```
This uses standard `supabase.auth.signUp()` with your public anon key to register interactive demo student accounts and publish live skills.

### Step D — Promoting an Admin Account Securely
Admin privileges cannot be assigned from the frontend. To promote an existing registered student to Admin, run in **Supabase SQL Editor**:
```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE email = 'admin@university.edu'
ON CONFLICT (user_id, role) DO NOTHING;
```

### Step E — Free Plan Quota Optimization & Monitoring
- Queries use pagination (`range()`), debounced search (`350ms`), and `staleTime` caching via TanStack Query.
- Realtime subscriptions subscribe **only** to the active conversation (`conversation_id=eq.<id>`) and the user's own notifications, unsubscribing cleanly on unmount.
- Monitor database size, MAUs, storage, and realtime concurrent connections in **Supabase Dashboard -> Project Settings -> Usage** (free-tier limits and policies may change over time).

---

## 5. Cloudflare Pages Deployment Guide

> Do **not** deploy on Vercel; this project is configured for **Cloudflare Pages**.

1. Push this repository to **GitHub**.
2. Log in to **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git**.
3. Select your GitHub repository and configure the build settings:
   - **Production branch:** `main`
   - **Framework preset:** `Vite` (or `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `/`
   - **Environment variables (Production & Preview):**
     - `VITE_SUPABASE_URL` = your Supabase project URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase anon/publishable key
   - **Node version (optional build env):** `NODE_VERSION = 22`
4. **SPA Routing Fallback:**
   - **Cloudflare Pages:** Automatically serves `index.html` (`200 OK`) for client-side React Router routes when no `404.html` exists—do **not** add `/* /index.html 200` in `_redirects` (which triggers error `100324` on Cloudflare Workers/Wrangler).
   - **Cloudflare Workers Static Assets:** Configured via [wrangler.jsonc](wrangler.jsonc) with `"not_found_handling": "single-page-application"`.
   This guarantees direct navigation or browser refresh works on `/dashboard`, `/explore`, `/profile`, `/messages`, `/community`, and `/admin` without 404 errors.
5. Update **Supabase -> Authentication -> URL Configuration** with your `.pages.dev` URL after the first deployment.

Official docs: [https://developers.cloudflare.com/pages/](https://developers.cloudflare.com/pages/)

---

## 6. Live Presentation Demonstration Flow (12 Steps)

1. **Ahmed** signs up at `/signup` and views/enhances his student profile (`/profile`).
2. **Ahmed** navigates to **Teach a Skill** (`/skills/add`) and adds *"Python Programming for Beginners"*.
3. **Ahmed** publishes his skill (`status = published`).
4. **Sara** signs up in a separate browser/incognito window and searches `"Python"` on `/explore`.
5. **Sara** opens Ahmed's skill (`/skills/:id`) and sends a learning request.
6. **Ahmed** receives a live notification badge, opens `/requests`, and clicks **Accept & Connect**.
7. The PostgreSQL RPC atomically updates the request, creates the `connections` record, and activates the private `conversations` thread.
8. **Sara** and **Ahmed** open `/messages` and exchange realtime messages.
9. Both schedule and coordinate a learning session under **My Learning** / **My Teaching**.
10. **Ahmed** publishes a post in **Campus Community** (`/community`).
11. **Sara** likes and comments on Ahmed's post.
12. Open **Student Dashboard** (`/dashboard`), **Notifications** (`/notifications`), **Connections** (`/connections`), and the **Admin Panel** (`/admin`).

---

## 7. QA & Verification Checklist

- [x] Unit & integration tests (`npm test`: Zod validators, formatting helpers, route guards, SkillCard, ConfirmDialog, Contact form)
- [x] TypeScript strict compile & Vite production bundle (`npm run build`)
- [x] Linter (`npm run lint`)
- [ ] Live Supabase E2E verification (Auth signup/login/reset, storage uploads, RLS cross-user isolation, learning request RPC acceptance, realtime chat delivery, community likes/comments, admin moderation) — complete after supplying your Supabase project credentials in `.env`.
