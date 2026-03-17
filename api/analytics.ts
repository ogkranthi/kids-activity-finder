import type { VercelRequest, VercelResponse } from '@vercel/node';
import { rateLimit } from './lib/rateLimit';

interface AnalyticsEvent {
  type: string;
  payload?: Record<string, unknown>;
  ts?: number;
}

const ALLOWED_TYPES = new Set([
  'pageview', 'search', 'category_click', 'card_open', 'save_toggle', 'waitlist_signup',
]);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limit: 60 events per minute per IP
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? 'unknown';
  const limited = rateLimit(`analytics:${ip}`, 60, 60_000);
  if (limited) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const event = req.body as Partial<AnalyticsEvent>;

  if (!event.type || !ALLOWED_TYPES.has(event.type)) {
    return res.status(400).json({ error: 'Invalid event type' });
  }

  // In production: write to Vercel KV, Postgres, or a service like Plausible/PostHog
  // For now: structured log (Vercel captures these)
  console.log(JSON.stringify({
    event: event.type,
    payload: event.payload ?? {},
    ts: event.ts ?? Date.now(),
    ip: ip.slice(0, 8) + '***', // partial IP for privacy
  }));

  return res.status(200).json({ ok: true });
}
