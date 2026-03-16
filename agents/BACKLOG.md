# Feature Backlog — KidsFinder

Agents pick from this backlog, implement features, and push PRs.
Mark items as `[x]` when a PR is opened (not when merged).

## Priority 1 — Core Functionality

- [ ] Add "saved activities" with localStorage persistence — heart icon on cards, saved page/section
- [ ] Add email capture / waitlist form in hero section — collect email + zip code, store in Vercel KV or API
- [ ] Add activity detail modal/page — click card to see full details, share link, map embed
- [ ] Add "registration deadline" countdown on cards approaching deadline (< 3 days)
- [ ] Add sort options — by date, price (low to high), distance, registration deadline

## Priority 2 — Search & Discovery

- [ ] Add "happening this week" / "happening this weekend" quick filters
- [ ] Add date range picker filter (calendar input for start/end date)
- [ ] Add multi-city select (chips instead of single dropdown)
- [ ] Add "similar activities" section on activity detail view
- [ ] Add URL-based filter state (so search results are shareable via URL params)

## Priority 3 — Data & Scrapers

- [ ] Add more sample activities (at least 20 total, covering all categories)
- [ ] Add Westford Recreation Department scraper
- [ ] Add Billerica Recreation Department scraper
- [ ] Add Tewksbury Recreation Department scraper
- [ ] Set up Vitest and add unit tests for the filtering logic in useActivities

## Priority 4 — Polish & UX

- [ ] Add loading skeleton cards while data loads
- [ ] Add smooth scroll-to-results when search is used
- [ ] Add keyboard navigation support (arrow keys through cards, Enter to open)
- [ ] Add dark mode toggle with CSS variables
- [ ] Add "last updated" timestamp showing when data was last scraped
- [ ] Improve mobile responsive design — collapsible filter sidebar
- [ ] Add Open Graph meta tags for social sharing
- [ ] Add favicon that isn't the default Vite one
- [ ] Add empty state illustrations (not just text)
- [ ] Add micro-animations on card hover and filter interactions

## Priority 5 — Infrastructure

- [ ] Add Vercel Postgres or Supabase for persistent activity storage
- [ ] Add error boundary component for graceful error handling
- [ ] Add simple analytics (page views, search queries, popular categories)
- [ ] Add rate limiting on API endpoints
- [ ] Add health check endpoint at /api/health
