import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '@vercel/postgres';

const DB_ENABLED = !!process.env.POSTGRES_URL;

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  let dbStatus: 'ok' | 'error' | 'disabled' = 'disabled';
  let activityCount: number | null = null;

  if (DB_ENABLED) {
    try {
      const { rows } = await sql`SELECT COUNT(*) as count FROM activities`;
      activityCount = parseInt((rows[0] as { count: string }).count, 10);
      dbStatus = 'ok';
    } catch {
      dbStatus = 'error';
    }
  }

  const status = dbStatus === 'error' ? 503 : 200;

  return res.status(status).json({
    status: dbStatus === 'error' ? 'degraded' : 'ok',
    service: 'kidsfinder',
    timestamp: new Date().toISOString(),
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local',
    db: { status: dbStatus, activityCount },
  });
}
