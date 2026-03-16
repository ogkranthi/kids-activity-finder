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
  location: {
    name: string;
    address: string;
    city: string;
    state: string;
    zip: string;
  };
  schedule: {
    startDate: string;
    endDate: string;
    days: string[];
    time: string;
    recurring: boolean;
  };
  registration: {
    required: boolean;
    deadline: string;
    url: string;
    fee: number;
    feeDescription: string;
  };
  tags: string[];
  scrapedAt: string;
  normalizedAt: string;
}

export const sampleActivities: Activity[] = [
  {
    id: '1',
    title: 'Spring Youth Soccer League',
    description: 'Join our spring soccer league for kids of all skill levels.',
    category: 'sports',
    ageMin: 5,
    ageMax: 12,
    source: 'Chelmsford Recreation Department',
    sourceUrl: 'https://www.townofchelmsford.us/recreation',
    provider: 'Chelmsford Youth Soccer Association',
    location: { name: 'McCarthy Middle School Fields', address: '250 North Rd', city: 'Chelmsford', state: 'MA', zip: '01824' },
    schedule: { startDate: '2026-04-11', endDate: '2026-06-20', days: ['Tuesday', 'Thursday', 'Saturday'], time: '5:30 PM - 7:00 PM', recurring: true },
    registration: { required: true, deadline: '2026-03-28', url: 'https://chelmsfordyouthsoccer.org/register', fee: 95, feeDescription: 'Includes jersey' },
    tags: ['soccer', 'team sport', 'spring'],
    scrapedAt: '2026-03-15T08:00:00Z',
    normalizedAt: '2026-03-15T08:01:00Z',
  },
  {
    id: '2',
    title: 'STEM Explorers Club',
    description: 'Hands-on science and engineering activities each week.',
    category: 'stem',
    ageMin: 7,
    ageMax: 11,
    source: 'Chelmsford Public Library',
    sourceUrl: 'https://www.chelmsfordlibrary.org/events',
    provider: 'Chelmsford Public Library',
    location: { name: 'Chelmsford Public Library', address: '25 Boston Rd', city: 'Chelmsford', state: 'MA', zip: '01824' },
    schedule: { startDate: '2026-04-06', endDate: '2026-05-25', days: ['Monday'], time: '3:30 PM - 5:00 PM', recurring: true },
    registration: { required: true, deadline: '2026-04-01', url: 'https://chelmsfordlibrary.org/stem-club', fee: 0, feeDescription: 'Free program' },
    tags: ['stem', 'science', 'free'],
    scrapedAt: '2026-03-15T08:00:00Z',
    normalizedAt: '2026-03-15T08:01:00Z',
  },
];
