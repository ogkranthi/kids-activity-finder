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

export class WestfordRecScraper extends BaseScraper {
  name = 'Westford Recreation Department';
  url = 'https://www.westfordma.gov/205/Recreation';

  async scrape(): Promise<ScrapedRawData> {
    // Westford uses a CivicRec portal — try direct programs page first
    const urls = [
      'https://www.westfordma.gov/205/Recreation',
      'https://westfordma.gov/recreation/programs',
    ];
    let html = '';
    for (const u of urls) {
      try {
        html = await this.fetchPage(u);
        if (html.length > 500) break;
      } catch { /* try next */ }
    }
    return { source: this.name, sourceUrl: this.url, html, scrapedAt: new Date().toISOString() };
  }
}

export class BillericaRecScraper extends BaseScraper {
  name = 'Billerica Recreation Department';
  url = 'https://www.town.billerica.ma.us/172/Recreation';

  async scrape(): Promise<ScrapedRawData> {
    const urls = [
      'https://www.town.billerica.ma.us/172/Recreation',
      'https://billericama.myrec.com/info/activities/default.aspx',
    ];
    let html = '';
    for (const u of urls) {
      try {
        html = await this.fetchPage(u);
        if (html.length > 500) break;
      } catch { /* try next */ }
    }
    return { source: this.name, sourceUrl: this.url, html, scrapedAt: new Date().toISOString() };
  }
}

export class TewksburyRecScraper extends BaseScraper {
  name = 'Tewksbury Recreation Department';
  url = 'https://www.tewksbury-ma.gov/recreation-department';

  async scrape(): Promise<ScrapedRawData> {
    const urls = [
      'https://www.tewksbury-ma.gov/recreation-department',
      'https://tewksburyma.myrec.com/info/activities/default.aspx',
    ];
    let html = '';
    for (const u of urls) {
      try {
        html = await this.fetchPage(u);
        if (html.length > 500) break;
      } catch { /* try next */ }
    }
    return { source: this.name, sourceUrl: this.url, html, scrapedAt: new Date().toISOString() };
  }
}

export const chelmsfordLowellScrapers: BaseScraper[] = [
  new ChelmsfordRecScraper(),
  new ChelmsfordLibraryScraper(),
  new LowellYMCAScraper(),
];

export const allScrapers: BaseScraper[] = [
  ...chelmsfordLowellScrapers,
  new WestfordRecScraper(),
  new BillericaRecScraper(),
  new TewksburyRecScraper(),
];
