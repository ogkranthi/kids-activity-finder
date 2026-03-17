import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ActivityCategory } from './data/activities';
import { sampleActivities } from './data/activities';
import { rateLimit, rateLimitStatus } from './lib/rateLimit';
import { getActivities } from './lib/db';
import type { ActivityFilters } from './lib/db';

const DB_ENABLED = !!process.env.POSTGRES_URL;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limit: 120 requests per minute per IP
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? 'unknown';
  const key = `activities:${ip}`;
  const limited = rateLimit(key, 120, 60_000);
  const { remaining, resetAt } = rateLimitStatus(key, 120);

  res.setHeader('X-RateLimit-Limit', '120');
  res.setHeader('X-RateLimit-Remaining', String(remaining));
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)));

  if (limited) {
    return res.status(429).json({ error: 'Too many requests. Please slow down.' });
  }

  const { q, ageMin, ageMax, categories, cities, city, startDate, endDate, freeOnly, sortBy, limit, offset } = req.query;

  if (DB_ENABLED) {
    try {
      const filters: ActivityFilters = {
        q:          typeof q === 'string' ? q : undefined,
        ageMin:     typeof ageMin === 'string' ? parseInt(ageMin, 10) : undefined,
        ageMax:     typeof ageMax === 'string' ? parseInt(ageMax, 10) : undefined,
        categories: typeof categories === 'string' ? categories.split(',') as ActivityCategory[] : undefined,
        cities:     typeof cities === 'string'
                      ? cities.split(',')
                      : typeof city === 'string' && city !== 'All Cities'
                        ? [city]
                        : undefined,
        startDate:  typeof startDate === 'string' ? startDate : undefined,
        endDate:    typeof endDate === 'string' ? endDate : undefined,
        freeOnly:   freeOnly === 'true',
        sortBy:     typeof sortBy === 'string' ? sortBy as ActivityFilters['sortBy'] : 'default',
        limit:      typeof limit === 'string' ? parseInt(limit, 10) : 100,
        offset:     typeof offset === 'string' ? parseInt(offset, 10) : 0,
      };

      const results = await getActivities(filters);
      return res.status(200).json({ activities: results, total: results.length, source: 'db' });
    } catch (err) {
      console.error('DB query failed, falling back to sample data:', err);
      // Fall through to sample data
    }
  }

  // ── Sample data fallback (no DB or DB error) ──────────────────────────────
  let results = [...sampleActivities];

  if (q && typeof q === 'string') {
    const query = q.toLowerCase();
    results = results.filter(a =>
      [a.title, a.description, a.provider, ...a.tags].join(' ').toLowerCase().includes(query)
    );
  }
  if (ageMin && typeof ageMin === 'string') results = results.filter(a => a.ageMax >= parseInt(ageMin, 10));
  if (ageMax && typeof ageMax === 'string') results = results.filter(a => a.ageMin <= parseInt(ageMax, 10));
  if (categories && typeof categories === 'string') {
    const cats = categories.split(',') as ActivityCategory[];
    results = results.filter(a => cats.includes(a.category));
  }
  if (city && typeof city === 'string' && city !== 'All Cities') results = results.filter(a => a.location.city === city);
  if (cities && typeof cities === 'string') {
    const cityList = cities.split(',');
    results = results.filter(a => cityList.includes(a.location.city));
  }
  if (startDate && typeof startDate === 'string') results = results.filter(a => a.schedule.endDate >= startDate);
  if (endDate && typeof endDate === 'string') results = results.filter(a => a.schedule.startDate <= endDate);
  if (freeOnly === 'true') results = results.filter(a => a.registration.fee === 0);

  return res.status(200).json({ activities: results, total: results.length, source: 'sample' });
}
