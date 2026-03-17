export type ActivityCategory =
  | 'sports'
  | 'arts'
  | 'stem'
  | 'music'
  | 'outdoors'
  | 'reading'
  | 'social'
  | 'camps'
  | 'classes'
  | 'events';

export interface ActivityLocation {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

export interface ActivitySchedule {
  startDate: string;
  endDate: string;
  days: string[];
  time: string;
  recurring: boolean;
}

export interface ActivityRegistration {
  required: boolean;
  deadline: string;
  url: string;
  fee: number;
  feeDescription: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  ageMin: number;
  ageMax: number;
  source: string;
  sourceUrl: string;
  provider: string;
  location: ActivityLocation;
  schedule: ActivitySchedule;
  registration: ActivityRegistration;
  tags: string[];
  scrapedAt: string;
  normalizedAt: string;
}

export interface SearchFilters {
  query: string;
  ageRange: [number, number];
  categories: ActivityCategory[];
  cities: string[];
  dateRange: [string, string];
  freeOnly: boolean;
  quickFilter: 'none' | 'this-week' | 'this-weekend';
}
