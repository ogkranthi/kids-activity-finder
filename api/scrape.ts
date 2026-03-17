import type { VercelRequest, VercelResponse } from '@vercel/node';
import { allScrapers } from './scrapers/base';
import { normalizeWithAI } from './scrapers/normalize';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  const expectedToken = process.env.SCRAPE_SECRET;

  if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Optional: filter to a specific scraper by name
  const sourceFilter = req.query.source as string | undefined;
  const scrapers = sourceFilter
    ? allScrapers.filter(s => s.name.toLowerCase().includes(sourceFilter.toLowerCase()))
    : allScrapers;

  if (scrapers.length === 0) {
    return res.status(404).json({ error: `No scraper found matching: ${sourceFilter}` });
  }

  const results: { source: string; activitiesFound: number; error?: string }[] = [];

  for (const scraper of scrapers) {
    try {
      const rawData = await scraper.scrape();
      const activities = await normalizeWithAI(rawData);
      results.push({ source: scraper.name, activitiesFound: activities.length });
    } catch (error) {
      results.push({
        source: scraper.name,
        activitiesFound: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return res.status(200).json({
    success: true,
    summary: {
      scrapersRun: results.length,
      totalActivities: results.reduce((sum, r) => sum + r.activitiesFound, 0),
      timestamp: new Date().toISOString(),
    },
    results,
  });
}
