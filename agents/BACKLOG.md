# Feature Backlog — KidsFinder

Agents pick from this backlog, implement features, and push PRs.
Mark items as `[x]` when a PR is opened (not when merged).

## Priority 1 — Core Functionality

- [x] Add "saved activities" with localStorage persistence — heart icon on cards, saved page/section
- [x] Add email capture / waitlist form in hero section — collect email + zip code, store in Vercel KV or API
- [x] Add activity detail modal/page — click card to see full details, share link, map embed
- [x] Add "registration deadline" countdown on cards approaching deadline (< 3 days)
- [x] Add sort options — by date, price (low to high), distance, registration deadline

## Priority 2 — Search & Discovery

- [x] Add "happening this week" / "happening this weekend" quick filters
- [x] Add date range picker filter (calendar input for start/end date)
- [x] Add multi-city select (chips instead of single dropdown)
- [x] Add "similar activities" section on activity detail view
- [x] Add URL-based filter state (so search results are shareable via URL params)

## Priority 3 — Data & Scrapers

- [x] Add more sample activities (at least 20 total, covering all categories)
- [ ] Add Westford Recreation Department scraper
- [ ] Add Billerica Recreation Department scraper
- [ ] Add Tewksbury Recreation Department scraper
- [x] Set up Vitest and add unit tests for the filtering logic in useActivities

## Priority 4 — Polish & UX

- [x] Add loading skeleton cards while data loads
- [x] Add smooth scroll-to-results when search is used
- [ ] Add keyboard navigation support (arrow keys through cards, Enter to open)
- [x] Add dark mode toggle with CSS variables
- [x] Add "last updated" timestamp showing when data was last scraped
- [x] Improve mobile responsive design — collapsible filter sidebar
- [x] Add Open Graph meta tags for social sharing
- [x] Add favicon that isn't the default Vite one
- [x] Add empty state illustrations (not just text)
- [x] Add micro-animations on card hover and filter interactions

## Priority 5 — Infrastructure

- [ ] Add Vercel Postgres or Supabase for persistent activity storage
- [x] Add error boundary component for graceful error handling
- [ ] Add simple analytics (page views, search queries, popular categories)
- [ ] Add rate limiting on API endpoints
- [x] Add health check endpoint at /api/health
