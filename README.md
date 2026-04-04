# KidsActivityFinder 🧒

Local kids activity discovery for the Chelmsford / Lowell MA area. Scrapes recreation departments, libraries, YMCAs, and community boards into one searchable interface.

## Tech Stack
- **Frontend**: React + TypeScript (Vite), Lucide icons, date-fns
- **Backend**: Vercel serverless functions (`/api`)
- **Database**: Vercel Postgres
- **Scraping**: Custom scrapers + Claude Haiku for AI normalization
- **Deployment**: Vercel with daily cron (`0 6 * * *`)

## Local Development

```bash
npm install
npm run dev        # Start dev server
npm run build      # Production build
npm test           # Run unit tests (Vitest)
```

## Environment Variables

Set these in Vercel dashboard (or `.env.local` for local dev):

| Variable              | Required | Description                                |
|-----------------------|----------|--------------------------------------------|
| `POSTGRES_URL`        | Yes      | Vercel Postgres connection string          |
| `POSTGRES_URL_NON_POOLING` | Yes | Vercel Postgres direct connection         |
| `ANTHROPIC_API_KEY`   | Yes      | Claude Haiku for scraper normalization     |
| `SCRAPE_SECRET`       | Yes      | Bearer token for protected API endpoints  |

> Without `POSTGRES_URL`, the app falls back to sample data automatically.

## Database Setup

After deploying, run migrations and seed initial data:

```bash
# 1. Run schema migration
curl -X POST https://your-app.vercel.app/api/migrate \
  -H "Authorization: Bearer $SCRAPE_SECRET"

# 2. Seed sample activities (first deploy only)
curl -X POST https://your-app.vercel.app/api/seed \
  -H "Authorization: Bearer $SCRAPE_SECRET"

# 3. Verify
curl https://your-app.vercel.app/api/health
```

## API Endpoints

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/activities` | GET | — | List/search activities (rate limited: 120/min) |
| `/api/waitlist` | POST | — | Join email waitlist (rate limited: 5/hr/IP) |
| `/api/analytics` | POST | — | Track events (rate limited: 60/min/IP) |
| `/api/health` | GET | — | Service health + DB status |
| `/api/scrape` | POST | Bearer | Run all scrapers, persist to DB |
| `/api/migrate` | POST | Bearer | Run DB migrations |
| `/api/seed` | POST | Bearer | Seed sample activities into DB |

### Activities query params
`q`, `ageMin`, `ageMax`, `categories` (csv), `cities` (csv), `startDate`, `endDate`, `freeOnly`, `sortBy`, `limit`, `offset`

## Scrapers

Sources scraped daily at 6 AM:
- Chelmsford Recreation Department
- Chelmsford Public Library
- Greater Lowell YMCA
- Westford Recreation Department
- Billerica Recreation Department
- Tewksbury Recreation Department

Run a specific scraper: `POST /api/scrape?source=westford`

## Project Structure

```
src/
  components/     UI components
  hooks/          useActivities, useSavedActivities, useKeyboardNav, useAnalytics
  data/           Sample activities (used as fallback)
  types/          TypeScript interfaces
  utils/          Constants
api/
  lib/
    db.ts         Vercel Postgres client + queries
    rateLimit.ts  In-memory rate limiter
  scrapers/
    base.ts       BaseScraper class + all 6 scrapers
    normalize.ts  Claude Haiku AI normalization
  migrations/     SQL schema files
  activities.ts   GET /api/activities
  scrape.ts       POST /api/scrape
  waitlist.ts     POST /api/waitlist
  analytics.ts    POST /api/analytics
  health.ts       GET /api/health
  migrate.ts      POST /api/migrate
  seed.ts         POST /api/seed
```
