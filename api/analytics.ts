import type { VercelRequest, VercelResponse } from '@vercel/node';
import { rateLimit } from './lib/rateLimit';
import { logAnalyticsEvent } from './lib/db';

const DB_ENABLED = !!process.env.POSTGRES_URL;

const ALLOWED_TYPES = new Set([
  'pageview', 'search', 'category_click', 'card_open', 'save_toggle', 'waitlist_signup',
]);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? 'unknown';
  if (rateLimit(`analytics:${ip}`, 60, 60_000)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const { type, payload } = req.body as { type?: string; payload?: Record<string, unknown> };

  if (!type || !ALLOWED_TYPES.has(type)) {
    return res.status(400).json({ error: 'Invalid event type' });
  }

  const ipPartial = ip.slice(0, 8) + '***';

  if (DB_ENABLED) {
    try {
      await logAnalyticsEvent(type, payload ?? {}, ipPartial);
    } catch (err) {
      // Non-critical — log but don't fail the request
      console.error('Analytics DB write failed:', err);
    }
  } else {
    console.log(JSON.stringify({ event: type, payload: payload ?? {}, ip: ipPartial }));
  }

  return res.status(200).json({ ok: true });
}
