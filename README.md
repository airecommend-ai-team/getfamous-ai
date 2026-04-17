# GetFamous.ai

PR automation platform for business owners who want to grow their brand through press releases for SEO and GEO (generative engine optimization).

## Tech stack

- **Next.js 14** (App Router), TypeScript, Tailwind CSS  
- **Clerk** — authentication  
- **Anthropic Claude** (`claude-sonnet-4-20250514`) — press release generation  
- **Prisma + SQLite** — local development database  
- **Vercel-ready** — see `vercel.json`

## Setup in 5 minutes

### 1. Get your Clerk API keys

- Go to [clerk.com](https://clerk.com)
- Create an account → Create application
- Copy **Publishable Key** and **Secret Key**
- Paste into `.env.local` (replace the placeholders)

### 2. Get your Anthropic API key

- Go to [console.anthropic.com](https://console.anthropic.com)
- Create an API key
- Paste into `.env.local` as `ANTHROPIC_API_KEY`

### 3. Run locally

Copy `.env.example` to `.env.local` and fill in your Clerk and Anthropic keys. **Include the `DATABASE_URL` line** from `.env.example` (SQLite for local dev — creates `prisma/dev.db`).

```bash
cp .env.example .env.local
# Edit .env.local — replace placeholders; keep DATABASE_URL for Prisma.
```

Then:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Deploy to Vercel

- Push to GitHub
- Go to [vercel.com](https://vercel.com) → **New Project**
- Import your GitHub repo
- Add **all** environment variables from `.env.example` (with real values). For production, replace `DATABASE_URL` with a hosted database (e.g. Vercel Postgres, Neon, PlanetScale) and update `prisma/schema.prisma` provider if you leave SQLite.
- Deploy

### 5. Connect getfamous.ai domain

- In Vercel project → **Settings** → **Domains**
- Add `getfamous.ai`
- Copy the DNS records shown
- Add them at your domain registrar (Namecheap, GoDaddy, etc.)
- Wait 10–30 minutes for propagation

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |

## Project structure (high level)

- `app/` — App Router pages and API routes  
- `app/dashboard/*` — Protected dashboard (Clerk middleware)  
- `app/api/generate` — Claude press release generation  
- `app/api/releases`, `app/api/clients` — CRUD APIs  
- `prisma/schema.prisma` — User, Client, PressRelease models  
- `middleware.ts` — Clerk route protection  

## License

Private / proprietary — your deployment.
