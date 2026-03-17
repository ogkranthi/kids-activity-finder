import type { VercelRequest, VercelResponse } from '@vercel/node';

interface WaitlistEntry {
  email: string;
  zip: string;
  joinedAt: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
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
