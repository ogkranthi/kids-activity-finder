export interface ScrapedRawData {
  source: string;
  sourceUrl: string;
  html: string;
  scrapedAt: string;
}

export abstract class BaseScraper {
  abstract name: string;
  abstract url: string;

  async fetchPage(url: string): Promise<string> {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'KidsFinder/1.0 (community activity aggregator)',
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status}`);
    }
    return response.text();
  }

  async scrape(): Promise<ScrapedRawData> {
    const html = await this.fetchPage(this.url);
    return {
      source: this.name,
      sourceUrl: this.url,
      html,
      scrapedAt: new Date().toISOString(),
    };
  }
}

export class ChelmsfordRecScraper extends BaseScraper {
  name = 'Chelmsford Recreation Department';
  url = 'https://www.townofchelmsford.us/recreation/programs';
}

export class ChelmsfordLibraryScraper extends BaseScraper {
  name = 'Chelmsford Public Library';
  url = 'https://www.chelmsfordlibrary.org/events/children';
}

export class LowellYMCAScraper extends BaseScraper {
  name = 'Greater Lowell YMCA';
  url = 'https://www.mvymca.org/lowell/youth-programs';
}

export const chelmsfordLowellScrapers: BaseScraper[] = [
  new ChelmsfordRecScraper(),
  new ChelmsfordLibraryScraper(),
  new LowellYMCAScraper(),
];
