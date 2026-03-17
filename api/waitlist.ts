import type { VercelRequest, VercelResponse } from '@vercel/node';
import { rateLimit } from './lib/rateLimit';
import { addToWaitlist } from './lib/db';

const DB_ENABLED = !!process.env.POSTGRES_URL;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limit: 5 signups per hour per IP
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? 'unknown';
  if (rateLimit(`waitlist:${ip}`, 5, 60 * 60_000)) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  const { email, zip } = req.body as { email?: string; zip?: string };

  if (!email || !zip) {
    return res.status(400).json({ error: 'email and zip are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }
  if (!/^\d{5}$/.test(zip)) {
    return res.status(400).json({ error: 'ZIP code must be 5 digits' });
  }

  if (DB_ENABLED) {
    try {
      const { alreadyExists } = await addToWaitlist(email, zip);
      if (alreadyExists) {
        return res.status(200).json({ success: true, message: 'Already on the waitlist!' });
      }
      return res.status(200).json({ success: true, message: 'Added to waitlist' });
    } catch (err) {
      console.error('Waitlist DB error:', err);
      return res.status(500).json({ error: 'Failed to save. Please try again.' });
    }
  }

  // No DB — log and return success
  console.log('Waitlist signup (no DB):', { email, zip, joinedAt: new Date().toISOString() });
  return res.status(200).json({ success: true, message: 'Added to waitlist' });
}
