# KidsFinder

Local kids activity discovery app for the Chelmsford/Lowell MA area. Scrapes recreation departments, libraries, YMCAs, and community boards to aggregate activities in one searchable interface.

## Tech Stack
- **Frontend**: React + TypeScript (Vite), React Router, Lucide React icons, date-fns
- **Backend**: Vercel serverless functions (API routes in `/api`)
- **Scraping**: Custom scrapers + Claude Haiku for AI normalization of raw HTML
- **Deployment**: Vercel with daily cron for scraping

## Project Structure
- `src/` — React frontend
  - `types/` — TypeScript interfaces (Activity, SearchFilters)
  - `data/` — Sample activity data
  - `utils/` — Constants (categories, cities, age range)
  - `hooks/` — useActivities hook (filtering logic)
  - `components/` — UI components (Header, Hero, SearchBar, Filters, ActivityCard, Footer)
- `api/` — Vercel serverless functions
  - `activities.ts` — GET endpoint with query filtering
  - `scrape.ts` — POST endpoint to run scrapers (auth required)
  - `data/` — Shared types and sample data
  - `scrapers/` — Base scraper class and implementations

## Commands
- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run preview` — Preview production build

## Key Design Decisions
- `verbatimModuleSyntax` is enabled — always use `import type` for type-only imports
- Sample data is used for MVP; scrapers are scaffolded but need real endpoints
- All styles in `src/App.css` using CSS custom properties
- Responsive design with 768px breakpoint
