import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ActivityCategory } from './data/activities';
import { sampleActivities } from './data/activities';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    q,
    ageMin,
    ageMax,
    categories,
    city,
    startDate,
    endDate,
    freeOnly,
  } = req.query;

  let results = [...sampleActivities];

  if (q && typeof q === 'string') {
    const query = q.toLowerCase();
    results = results.filter(a =>
      [a.title, a.description, a.provider, ...a.tags]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }

  if (ageMin && typeof ageMin === 'string') {
    const min = parseInt(ageMin, 10);
    results = results.filter(a => a.ageMax >= min);
  }

  if (ageMax && typeof ageMax === 'string') {
    const max = parseInt(ageMax, 10);
    results = results.filter(a => a.ageMin <= max);
  }

  if (categories && typeof categories === 'string') {
    const cats = categories.split(',') as ActivityCategory[];
    results = results.filter(a => cats.includes(a.category));
  }

  if (city && typeof city === 'string' && city !== 'All Cities') {
    results = results.filter(a => a.location.city === city);
  }

  if (startDate && typeof startDate === 'string') {
    results = results.filter(a => a.schedule.endDate >= startDate);
  }

  if (endDate && typeof endDate === 'string') {
    results = results.filter(a => a.schedule.startDate <= endDate);
  }

  if (freeOnly === 'true') {
    results = results.filter(a => a.registration.fee === 0);
  }

  return res.status(200).json({ activities: results, total: results.length });
}
