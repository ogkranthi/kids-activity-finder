import type { ScrapedRawData } from './base';
import type { Activity } from '../data/activities';

const SYSTEM_PROMPT = `You are an AI that extracts structured kids activity data from raw HTML content.
Extract all kids activities found and return them as a JSON array of objects with these fields:
- title, description, category (one of: sports, arts, stem, music, outdoors, reading, social, camps, classes, events)
- ageMin, ageMax (numbers)
- provider (organization name)
- location: { name, address, city, state, zip }
- schedule: { startDate (YYYY-MM-DD), endDate (YYYY-MM-DD), days (array), time, recurring (boolean) }
- registration: { required (boolean), deadline (YYYY-MM-DD or empty), url, fee (number), feeDescription }
- tags (array of strings)

Return ONLY valid JSON. If no activities found, return an empty array [].`;

function stripHtml(html: string): string {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000);
}

function extractJson(text: string): unknown[] {
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]) as unknown[];
    } catch {
      return [];
    }
  }
  return [];
}

export async function normalizeWithAI(raw: ScrapedRawData): Promise<Partial<Activity>[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('ANTHROPIC_API_KEY not set');
    return [];
  }

  const strippedContent = stripHtml(raw.html);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Extract kids activities from this content scraped from ${raw.source} (${raw.sourceUrl}):\n\n${strippedContent}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    console.error(`AI normalization failed: ${response.status}`);
    return [];
  }

  const data = (await response.json()) as {
    content: Array<{ type: string; text: string }>;
  };
  const text = data.content?.[0]?.text ?? '';
  const activities = extractJson(text);

  return activities.map((item, index) => {
    const a = item as Record<string, unknown>;
    return {
      id: `${raw.source.replace(/\s+/g, '-').toLowerCase()}-${index}`,
      ...a,
      source: raw.source,
      sourceUrl: raw.sourceUrl,
      scrapedAt: raw.scrapedAt,
      normalizedAt: new Date().toISOString(),
    } as Partial<Activity>;
  });
}
