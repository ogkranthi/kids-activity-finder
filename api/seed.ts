import type { VercelRequest, VercelResponse } from '@vercel/node';
import { upsertActivities, getActivities } from './lib/db';
import { sampleActivities } from './data/activities';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  const expectedToken = process.env.SCRAPE_SECRET;
  if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Check if DB already has data
  const existing = await getActivities({ limit: 1 });
  if (existing.length > 0 && req.query.force !== 'true') {
    return res.status(200).json({
      message: 'DB already has activities. Pass ?force=true to reseed.',
      count: existing.length,
    });
  }

  // Import the full 22-activity sample set from the frontend data
  // (cast is safe — same shape, just imported from api/data)
  const { saved, errors } = await upsertActivities(sampleActivities as never);

  return res.status(200).json({
    success: true,
    seeded: saved,
    errors,
    message: `Seeded ${saved} activities into Postgres`,
  });
}
