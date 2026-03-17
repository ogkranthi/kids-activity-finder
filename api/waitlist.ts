import type { VercelRequest, VercelResponse } from '@vercel/node';
import { rateLimit } from './lib/rateLimit';

interface WaitlistEntry {
  email: string;
  zip: string;
  joinedAt: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limit: 5 signups per hour per IP
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? 'unknown';
  if (rateLimit(`waitlist:${ip}`, 5, 60 * 60_000)) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  const { email, zip } = req.body as Partial<WaitlistEntry>;

  if (!email || !zip) {
    return res.status(400).json({ error: 'email and zip are required' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  if (!/^\d{5}$/.test(zip)) {
    return res.status(400).json({ error: 'ZIP code must be 5 digits' });
  }

  // In production: store in Vercel KV / Postgres / etc.
  // For now, log and return success.
  console.log('Waitlist signup:', { email, zip, joinedAt: new Date().toISOString() });

  return res.status(200).json({ success: true, message: 'Added to waitlist' });
}
