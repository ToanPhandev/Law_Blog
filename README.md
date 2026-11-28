# Law Blog — Bilingual Legal Publishing & CMS Monorepo

A full-stack, bilingual (**Vietnamese / English**) legal blog and content management platform built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS v4**, **Prisma ORM**, and **PostgreSQL (Supabase)**.

Designed as a **Yarn 3 Workspaces monorepo**, the project cleanly separates the public-facing reader portal (`app`), the role-based editorial CMS (`admin`), and the shared database layer (`packages/database`), with full Web and Mobile responsiveness.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture & Project Structure](#architecture--project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup & Security (RLS)](#database-setup--security-rls)
- [Deployment (Vercel)](#deployment-vercel)
- [License](#license)

---

## Key Features

### Public Legal Portal (`app/`)
- **Bilingual Support (VI / EN):** Seamless language switching with localized UI dictionaries and bilingual article fields (`titleEn`, `excerptEn`, `contentEn`, SEO metadata) with graceful fallback to Vietnamese when a translation is unavailable.
- **Real-Time Database Content:** Queries published articles, categories, tags, author profiles, and site settings directly from PostgreSQL via Prisma.
- **Legal Document References:** Links articles to structured statutory/legal documents (document number, issuing body, effective date, PDF link).
- **Fast Search & Taxonomy:** Instant article search via `/search.json` and expandable search dock, plus paginated category and tag archives.
- **SEO & Syndication:** Dynamic OpenGraph & Twitter card generation, automated `sitemap.xml`, `robots.txt`, RSS feed generation, and strict HTTP security headers (CSP, HSTS, `X-Frame-Options`).
- **Reader Experience:** Light/Dark mode (`next-themes`), responsive mobile navigation, reading progress & scroll-to-top controls, and Giscus comment integration.

### Admin CMS Dashboard (`admin/`)
- **Authentication & RBAC:** Powered by **NextAuth.js v5 (beta)** with JWT sessions, `SUPERADMIN` and `AUTHOR` roles, and an account approval lifecycle (`PENDING`, `APPROVED`, `LOCKED`, `BANNED`).
- **Rich Text & Bilingual Editor:** **TipTap v3** WYSIWYG editor supporting tables, highlights, alignment, links, embedded images, bilingual tabs, and independent background auto-save drafts.
- **Smart PDF-to-Article Importer:** Extracts and cleans structured legal text from PDF files (`unpdf`) directly into editor-ready HTML.
- **Media Storage:** Direct browser image upload and cleanup using **Supabase Storage**.
- **Category Safe Delete:** Transaction-safe category deletion that safely reassigns associated posts to a default archive category.
- **Traffic Analytics:** Daily article view tracking (`PostViewStat`) with interactive line/bar charts, date-range filters, and site-wide vs. author-level metrics.
- **Automated Security & Workflow Emails:** Branded HTML emails via **Nodemailer** for password resets, new-author approval alerts, role-change audit logs, and one-click emergency account locking.
- **Site Contact Settings CMS:** Manage brand name, office address, hotline, working hours, and social links directly from the dashboard.
- **Mobile-First Admin UX:** Responsive layouts and a dedicated mobile taskbar for managing content on the go.

### Shared Database Package (`packages/database/`)
- Centralized Prisma schema (`11` models) and singleton Prisma Client shared across workspaces (`@law-blog/database`).
- Built-in **PostgreSQL Row Level Security (RLS)** migration script (`enable-rls.sql` / `scripts/enable-rls.js`) to harden Supabase PostgREST exposure while keeping Prisma server queries functional.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling & UI** | Tailwind CSS v4, Radix UI, Headless UI, Lucide Icons, Framer Motion |
| **Rich Text & Parsing** | TipTap v3, `unpdf`, Remark / Rehype, Pliny |
| **Database & ORM** | PostgreSQL (Supabase), Prisma ORM 5 |
| **Authentication** | NextAuth.js v5 (beta), `bcryptjs` |
| **Storage & Email** | Supabase Storage, Nodemailer (SMTP / Gmail) |
| **Tooling** | Yarn 3 Workspaces, ESLint 9, Prettier, Husky, lint-staged |

---

## Architecture & Project Structure

```text
.
├── app/                     # Public legal blog frontend (Next.js 15)
│   ├── app/                 # App Router pages, SEO routes, search API
│   ├── components/          # UI components, navigation, search dock, theme toggle
│   ├── layouts/             # Article, author, and list layouts
│   ├── lib/                 # Prisma data fetchers, i18n (vi/en), content helpers
│   └── scripts/             # Post-build RSS & asset scripts
├── admin/                   # Editorial CMS dashboard (Next.js 15)
│   ├── src/app/             # Dashboard pages, Server Actions, NextAuth API route
│   ├── src/components/      # TipTap editor, analytics charts, post/user tables, UI kit
│   ├── src/lib/             # Mailer, PDF parser, Supabase storage client, slug utils
│   ├── seed.js              # Initial Superadmin seeding script
│   └── update-admin.js      # Superadmin credential update helper
├── packages/
│   └── database/            # Shared @law-blog/database workspace
│       ├── prisma/          # schema.prisma
│       ├── src/             # Singleton PrismaClient export
│       ├── enable-rls.sql   # Supabase RLS hardening SQL
│       └── scripts/         # Automated RLS enablement script
└── package.json             # Yarn 3 workspace root
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20.x`
- **Yarn** `3.6.1` (managed via Corepack / `.yarn/releases/yarn-3.6.1.cjs`)
- A **PostgreSQL** database (e.g., [Supabase](https://supabase.com/))
- *(Optional)* A **Supabase Storage** bucket named `blog-media` for image uploads and a Gmail App Password for transactional emails.

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/ToanPhandev/Law_Blog.git
cd Law_Blog
yarn install
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your own credentials:

```bash
cp .env.example .env
cp app/.env.example app/.env
cp admin/.env.example admin/.env
cp packages/database/.env.example packages/database/.env
```

### 3. Generate Prisma Client & Push Schema

```bash
yarn workspace @law-blog/database prisma generate
yarn workspace @law-blog/database prisma db push
```

### 4. Seed the Initial Superadmin Account

Ensure `INITIAL_SUPERADMIN_EMAIL` and `INITIAL_SUPERADMIN_PASSWORD` are set in `admin/.env`, then run:

```bash
node admin/seed.js
```

### 5. Run Locally

Run both workspaces concurrently from the root:

```bash
yarn dev
```

Or start each application individually:

```bash
# Public Blog (default: http://localhost:3000)
yarn workspace law-blog-web dev

# Admin CMS (run on port 3001)
yarn workspace law-blog-admin dev -p 3001
```

---

## Environment Variables

> **Security Note:** Never commit `.env` files or real credentials to version control.

### Shared / Database (`packages/database/.env`, `app/.env`, `admin/.env`)
| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL pooled connection string (e.g., Supabase transaction pooler) |
| `DIRECT_URL` | Yes | Direct PostgreSQL connection string used by Prisma for schema push/migrations |

### Public Blog (`app/.env`)
| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical public URL of the blog (used for SEO, OpenGraph, sitemap, RSS) |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL (if displaying media assets) |
| `NEXT_UMAMI_ID` | Optional | Umami Analytics website ID |
| `NEXT_PUBLIC_GISCUS_REPO` | Optional | GitHub repo (`owner/repo`) for Giscus comments |
| `NEXT_PUBLIC_GISCUS_REPOSITORY_ID` | Optional | Giscus repository ID |
| `NEXT_PUBLIC_GISCUS_CATEGORY` | Optional | Giscus discussion category name |
| `NEXT_PUBLIC_GISCUS_CATEGORY_ID` | Optional | Giscus discussion category ID |

### Admin CMS (`admin/.env`)
| Variable | Required | Description |
| --- | --- | --- |
| `NEXTAUTH_SECRET` | Yes | Random high-entropy secret for signing NextAuth JWT sessions (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_ADMIN_URL` | Recommended | Base URL of the Admin CMS (used in email links; defaults to `http://localhost:3001`) |
| `NEXT_PUBLIC_APP_URL` | Recommended | Base URL of the public blog (used for "View Live Post" links) |
| `ROOT_SUPERADMIN_EMAIL` | Recommended | Protected root superadmin email that cannot be demoted or locked |
| `INITIAL_SUPERADMIN_EMAIL` | For seed | Email used by `admin/seed.js` to create the first superadmin |
| `INITIAL_SUPERADMIN_PASSWORD` | For seed | Password used by `admin/seed.js` |
| `NEXT_PUBLIC_SUPABASE_URL` | For uploads | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For uploads | Supabase anon/publishable key for `blog-media` Storage bucket |
| `GMAIL_USER` | For email | Gmail address used by Nodemailer |
| `GMAIL_APP_PASSWORD` | For email | 16-character Gmail App Password |

---

## Database Setup & Security (RLS)

When hosting PostgreSQL on **Supabase**, you can enable Row Level Security across all public tables to block direct PostgREST access while allowing Prisma (server-side direct/pooler connection) to operate normally:

```bash
yarn workspace @law-blog/database enable-rls
```

Alternatively, execute `packages/database/enable-rls.sql` directly in the Supabase SQL Editor.

---

## Deployment (Vercel)

This monorepo is designed to be deployed as **two separate Vercel projects** pointing to the same GitHub repository:

1. **Public Blog (`app`)**
   - **Root Directory:** `app`
   - **Build Command:** `yarn build` (runs `prisma generate`, `next build`, and post-build RSS script)
   - Configure the `app` environment variables in Vercel Project Settings.
2. **Admin CMS (`admin`)**
   - **Root Directory:** `admin`
   - **Build Command:** `yarn build` (runs `prisma generate` and `next build`)
   - Configure the `admin` environment variables (including a strong `NEXTAUTH_SECRET`) in Vercel Project Settings.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
The public blog foundation was originally inspired by [Tailwind Nextjs Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog).
