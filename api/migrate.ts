import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '@vercel/postgres';
import { readFileSync } from 'fs';
import { join } from 'path';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  const expectedToken = process.env.SCRAPE_SECRET;
  if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const migrationPath = join(process.cwd(), 'api', 'migrations', '001_initial_schema.sql');
    const migrationSql = readFileSync(migrationPath, 'utf-8');

    // Split on semicolons, run each statement
    const statements = migrationSql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    const results: string[] = [];
    for (const statement of statements) {
      await sql.query(statement);
      // Extract table/index name for logging
      const match = statement.match(/(?:CREATE TABLE|CREATE INDEX)\s+(?:IF NOT EXISTS\s+)?(\S+)/i);
      if (match) results.push(match[1]);
    }

    return res.status(200).json({
      success: true,
      message: 'Migration complete',
      created: results,
    });
  } catch (err) {
    console.error('Migration failed:', err);
    return res.status(500).json({
      error: 'Migration failed',
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}
