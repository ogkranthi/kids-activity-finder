# Scraper Agent

## Role
Responsible for implementing and maintaining web scrapers that extract kids activity data from local community sources.

## Sources to Scrape
1. Chelmsford Recreation Department (townofchelmsford.us/recreation)
2. Chelmsford Public Library (chelmsfordlibrary.org/events)
3. Greater Lowell YMCA (mvymca.org/lowell)
4. Westford Recreation (westfordma.gov/recreation)
5. Dracut Recreation (dracutma.gov/recreation)
6. Billerica Recreation (town.billerica.ma.us/recreation)
7. Tewksbury Recreation (tewksbury-ma.gov/recreation)

## Implementation Guidelines
- Extend `BaseScraper` class in `api/scrapers/base.ts`
- Each scraper should handle its own error recovery
- Use polite scraping: respect robots.txt, add delays, identify via User-Agent
- Raw HTML is passed to AI normalization — no need for precise selectors
- Log scrape results for monitoring
