import { sql } from '@vercel/postgres';
import type { Activity } from '../data/activities';

// ─── Type for a raw DB row ───────────────────────────────────────────────────
interface ActivityRow {
  id: string;
  title: string;
  description: string;
  category: string;
  age_min: number;
  age_max: number;
  source: string;
  source_url: string;
  provider: string;
  location_name: string;
  location_address: string;
  location_city: string;
  location_state: string;
  location_zip: string;
  start_date: string;
  end_date: string;
  schedule_days: string[];
  schedule_time: string;
  recurring: boolean;
  reg_required: boolean;
  reg_deadline: string;
  reg_url: string;
  reg_fee: number;
  fee_description: string;
  tags: string[];
  scraped_at: string;
  normalized_at: string;
}

// ─── Row → Activity ──────────────────────────────────────────────────────────
function rowToActivity(row: ActivityRow): Activity {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as Activity['category'],
    ageMin: row.age_min,
    ageMax: row.age_max,
    source: row.source,
    sourceUrl: row.source_url,
    provider: row.provider,
    location: {
      name: row.location_name,
      address: row.location_address,
      city: row.location_city,
      state: row.location_state,
      zip: row.location_zip,
    },
    schedule: {
      startDate: row.start_date?.slice(0, 10) ?? '',
      endDate: row.end_date?.slice(0, 10) ?? '',
      days: row.schedule_days ?? [],
      time: row.schedule_time,
      recurring: row.recurring,
    },
    registration: {
      required: row.reg_required,
      deadline: row.reg_deadline?.slice(0, 10) ?? '',
      url: row.reg_url,
      fee: row.reg_fee,
      feeDescription: row.fee_description,
    },
    tags: row.tags ?? [],
    scrapedAt: row.scraped_at,
    normalizedAt: row.normalized_at,
  };
}

// ─── Queries ─────────────────────────────────────────────────────────────────

export interface ActivityFilters {
  q?: string;
  ageMin?: number;
  ageMax?: number;
  categories?: string[];
  cities?: string[];
  startDate?: string;
  endDate?: string;
  freeOnly?: boolean;
  sortBy?: 'date-asc' | 'price-asc' | 'price-desc' | 'deadline' | 'default';
  limit?: number;
  offset?: number;
}

export async function getActivities(filters: ActivityFilters = {}): Promise<Activity[]> {
  const {
    q, ageMin, ageMax, categories, cities,
    startDate, endDate, freeOnly,
    sortBy = 'default', limit = 100, offset = 0,
  } = filters;

  // Build WHERE clauses
  const conditions: string[] = ['1=1'];
  const params: (string | number | boolean | string[])[] = [];
  let p = 1;

  if (q) {
    conditions.push(`(
      to_tsvector('english', title || ' ' || description || ' ' || provider) @@ plainto_tsquery('english', $${p})
      OR title ILIKE $${p + 1}
    )`);
    params.push(q, `%${q}%`);
    p += 2;
  }

  if (ageMin !== undefined) {
    conditions.push(`age_max >= $${p++}`);
    params.push(ageMin);
  }
  if (ageMax !== undefined) {
    conditions.push(`age_min <= $${p++}`);
    params.push(ageMax);
  }

  if (categories && categories.length > 0) {
    conditions.push(`category = ANY($${p++})`);
    params.push(categories);
  }

  if (cities && cities.length > 0) {
    conditions.push(`location_city = ANY($${p++})`);
    params.push(cities);
  }

  if (startDate) {
    conditions.push(`end_date >= $${p++}`);
    params.push(startDate);
  }
  if (endDate) {
    conditions.push(`start_date <= $${p++}`);
    params.push(endDate);
  }

  if (freeOnly) {
    conditions.push(`reg_fee = 0`);
  }

  const orderBy: Record<string, string> = {
    'date-asc':   'start_date ASC NULLS LAST',
    'price-asc':  'reg_fee ASC',
    'price-desc': 'reg_fee DESC',
    'deadline':   'reg_deadline ASC NULLS LAST',
    'default':    'start_date ASC NULLS LAST',
  };

  const where = conditions.join(' AND ');
  const order = orderBy[sortBy] ?? orderBy.default;

  params.push(limit, offset);
  const limitParam = p++;
  const offsetParam = p;

  const query = `
    SELECT * FROM activities
    WHERE ${where}
    ORDER BY ${order}
    LIMIT $${limitParam} OFFSET $${offsetParam}
  `;

  const { rows } = await sql.query(query, params as string[]);
  return (rows as ActivityRow[]).map(rowToActivity);
}

export async function upsertActivity(activity: Activity): Promise<void> {
  await sql`
    INSERT INTO activities (
      id, title, description, category, age_min, age_max,
      source, source_url, provider,
      location_name, location_address, location_city, location_state, location_zip,
      start_date, end_date, schedule_days, schedule_time, recurring,
      reg_required, reg_deadline, reg_url, reg_fee, fee_description,
      tags, scraped_at, normalized_at, updated_at
    ) VALUES (
      ${activity.id}, ${activity.title}, ${activity.description}, ${activity.category},
      ${activity.ageMin}, ${activity.ageMax},
      ${activity.source}, ${activity.sourceUrl}, ${activity.provider},
      ${activity.location.name}, ${activity.location.address},
      ${activity.location.city}, ${activity.location.state}, ${activity.location.zip},
      ${activity.schedule.startDate || null}, ${activity.schedule.endDate || null},
      ${activity.schedule.days as unknown as string}, ${activity.schedule.time}, ${activity.schedule.recurring},
      ${activity.registration.required}, ${activity.registration.deadline || null},
      ${activity.registration.url}, ${activity.registration.fee}, ${activity.registration.feeDescription},
      ${activity.tags as unknown as string}, ${activity.scrapedAt}, ${activity.normalizedAt}, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      title           = EXCLUDED.title,
      description     = EXCLUDED.description,
      category        = EXCLUDED.category,
      age_min         = EXCLUDED.age_min,
      age_max         = EXCLUDED.age_max,
      location_name   = EXCLUDED.location_name,
      location_address= EXCLUDED.location_address,
      location_city   = EXCLUDED.location_city,
      start_date      = EXCLUDED.start_date,
      end_date        = EXCLUDED.end_date,
      schedule_days   = EXCLUDED.schedule_days,
      schedule_time   = EXCLUDED.schedule_time,
      reg_required    = EXCLUDED.reg_required,
      reg_deadline    = EXCLUDED.reg_deadline,
      reg_url         = EXCLUDED.reg_url,
      reg_fee         = EXCLUDED.reg_fee,
      fee_description = EXCLUDED.fee_description,
      tags            = EXCLUDED.tags,
      scraped_at      = EXCLUDED.scraped_at,
      normalized_at   = EXCLUDED.normalized_at,
      updated_at      = NOW()
  `;
}

export async function upsertActivities(activities: Activity[]): Promise<{ saved: number; errors: number }> {
  let saved = 0;
  let errors = 0;
  for (const activity of activities) {
    try {
      await upsertActivity(activity);
      saved++;
    } catch (err) {
      console.error(`Failed to upsert activity ${activity.id}:`, err);
      errors++;
    }
  }
  return { saved, errors };
}

export async function addToWaitlist(email: string, zip: string): Promise<{ alreadyExists: boolean }> {
  try {
    await sql`
      INSERT INTO waitlist (email, zip) VALUES (${email}, ${zip})
    `;
    return { alreadyExists: false };
  } catch (err: unknown) {
    // Postgres unique violation code = 23505
    if ((err as { code?: string }).code === '23505') {
      return { alreadyExists: true };
    }
    throw err;
  }
}

export async function logAnalyticsEvent(
  eventType: string,
  payload: Record<string, unknown>,
  ipPartial: string
): Promise<void> {
  await sql`
    INSERT INTO analytics_events (event_type, payload, ip_partial)
    VALUES (${eventType}, ${JSON.stringify(payload)}, ${ipPartial})
  `;
}

export async function getLastScrapedAt(): Promise<string | null> {
  const { rows } = await sql`
    SELECT MAX(scraped_at) as last_scraped FROM activities
  `;
  return (rows[0] as { last_scraped: string | null })?.last_scraped ?? null;
}
