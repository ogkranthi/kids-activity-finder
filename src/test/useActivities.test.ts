import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useActivities } from '../hooks/useActivities';
import type { Activity } from '../types/activity';

// Minimal activity factory
function makeActivity(overrides: Partial<Activity> = {}): Activity {
  return {
    id: 'test-1',
    title: 'Test Activity',
    description: 'A test activity',
    category: 'sports',
    ageMin: 5,
    ageMax: 10,
    source: 'Test Source',
    sourceUrl: 'https://example.com',
    provider: 'Test Provider',
    location: {
      name: 'Test Venue',
      address: '1 Main St',
      city: 'Chelmsford',
      state: 'MA',
      zip: '01824',
    },
    schedule: {
      startDate: '2026-05-01',
      endDate: '2026-05-31',
      days: ['Monday'],
      time: '4:00 PM',
      recurring: true,
    },
    registration: {
      required: true,
      deadline: '2026-04-20',
      url: 'https://example.com/register',
      fee: 50,
      feeDescription: 'Per session',
    },
    tags: ['outdoor', 'team'],
    scrapedAt: '2026-03-15T08:00:00Z',
    normalizedAt: '2026-03-15T08:01:00Z',
    ...overrides,
  };
}

const soccerActivity = makeActivity({ id: '1', title: 'Youth Soccer', category: 'sports', ageMin: 5, ageMax: 12 });
const artActivity = makeActivity({ id: '2', title: 'Kids Art Studio', category: 'arts', ageMin: 6, ageMax: 10, location: { name: 'Westford CC', address: '90 Landry Ln', city: 'Westford', state: 'MA', zip: '01886' } });
const freeActivity = makeActivity({ id: '3', title: 'Story Time', category: 'reading', ageMin: 3, ageMax: 5, registration: { required: false, deadline: '', url: '', fee: 0, feeDescription: 'Free' } });
const stemActivity = makeActivity({ id: '4', title: 'STEM Club', category: 'stem', ageMin: 8, ageMax: 14, tags: ['coding', 'robots'], location: { name: 'Library', address: '25 Boston Rd', city: 'Lowell', state: 'MA', zip: '01852' } });

const activities = [soccerActivity, artActivity, freeActivity, stemActivity];

describe('useActivities — filtering', () => {
  beforeEach(() => {
    // Reset URL params before each test
    window.history.replaceState(null, '', '/');
  });

  it('returns all activities by default', () => {
    const { result } = renderHook(() => useActivities(activities));
    expect(result.current.filteredActivities).toHaveLength(4);
  });

  it('filters by text query (title)', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => result.current.updateFilter('query', 'soccer'));
    expect(result.current.filteredActivities).toHaveLength(1);
    expect(result.current.filteredActivities[0].id).toBe('1');
  });

  it('filters by text query (tag)', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => result.current.updateFilter('query', 'coding'));
    expect(result.current.filteredActivities).toHaveLength(1);
    expect(result.current.filteredActivities[0].id).toBe('4');
  });

  it('query is case-insensitive', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => result.current.updateFilter('query', 'STEM'));
    expect(result.current.filteredActivities).toHaveLength(1);
  });

  it('filters by single category', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => result.current.toggleCategory('arts'));
    expect(result.current.filteredActivities).toHaveLength(1);
    expect(result.current.filteredActivities[0].id).toBe('2');
  });

  it('filters by multiple categories (OR logic)', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => {
      result.current.toggleCategory('arts');
      result.current.toggleCategory('stem');
    });
    expect(result.current.filteredActivities).toHaveLength(2);
  });

  it('untoggling a category removes the filter', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => result.current.toggleCategory('arts'));
    act(() => result.current.toggleCategory('arts'));
    expect(result.current.filteredActivities).toHaveLength(4);
  });

  it('filters by age range — excludes out-of-range activities', () => {
    const { result } = renderHook(() => useActivities(activities));
    // freeActivity is ages 3-5; setting min to 6 should exclude it
    act(() => result.current.updateFilter('ageRange', [6, 18]));
    const ids = result.current.filteredActivities.map(a => a.id);
    expect(ids).not.toContain('3');
  });

  it('filters by age range — includes overlapping activities', () => {
    const { result } = renderHook(() => useActivities(activities));
    // ages 5-7 — should include soccer (5-12), art (6-10), free (3-5)
    act(() => result.current.updateFilter('ageRange', [5, 7]));
    const ids = result.current.filteredActivities.map(a => a.id);
    expect(ids).toContain('1');
    expect(ids).toContain('2');
    expect(ids).toContain('3');
    expect(ids).not.toContain('4'); // stem is 8-14
  });

  it('filters by single city', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => result.current.toggleCity('Westford'));
    expect(result.current.filteredActivities).toHaveLength(1);
    expect(result.current.filteredActivities[0].id).toBe('2');
  });

  it('filters by multiple cities (OR logic)', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => {
      result.current.toggleCity('Westford');
      result.current.toggleCity('Lowell');
    });
    expect(result.current.filteredActivities).toHaveLength(2);
  });

  it('filters free only', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => result.current.updateFilter('freeOnly', true));
    expect(result.current.filteredActivities).toHaveLength(1);
    expect(result.current.filteredActivities[0].id).toBe('3');
  });

  it('resetFilters clears everything', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => {
      result.current.updateFilter('query', 'soccer');
      result.current.toggleCategory('arts');
      result.current.updateFilter('freeOnly', true);
    });
    act(() => result.current.resetFilters());
    expect(result.current.filteredActivities).toHaveLength(4);
  });

  it('activeFilterCount is 0 by default', () => {
    const { result } = renderHook(() => useActivities(activities));
    expect(result.current.activeFilterCount).toBe(0);
  });

  it('activeFilterCount increments per active filter', () => {
    const { result } = renderHook(() => useActivities(activities));
    act(() => {
      result.current.updateFilter('query', 'test');
      result.current.toggleCategory('sports');
      result.current.updateFilter('freeOnly', true);
    });
    expect(result.current.activeFilterCount).toBe(3);
  });
});

describe('useActivities — sorting', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  const cheapActivity = makeActivity({ id: 'cheap', title: 'Cheap', registration: { required: false, deadline: '', url: '', fee: 10, feeDescription: '' }, schedule: { startDate: '2026-06-01', endDate: '2026-06-01', days: [], time: '', recurring: false } });
  const expensiveActivity = makeActivity({ id: 'exp', title: 'Expensive', registration: { required: true, deadline: '2026-05-01', url: '', fee: 200, feeDescription: '' }, schedule: { startDate: '2026-04-01', endDate: '2026-04-01', days: [], time: '', recurring: false } });
  const sortActivities = [cheapActivity, expensiveActivity];

  it('sorts by date ascending', () => {
    const { result } = renderHook(() => useActivities(sortActivities));
    act(() => result.current.setSortBy('date-asc'));
    expect(result.current.filteredActivities[0].id).toBe('exp'); // April before June
  });

  it('sorts by price ascending', () => {
    const { result } = renderHook(() => useActivities(sortActivities));
    act(() => result.current.setSortBy('price-asc'));
    expect(result.current.filteredActivities[0].id).toBe('cheap');
  });

  it('sorts by price descending', () => {
    const { result } = renderHook(() => useActivities(sortActivities));
    act(() => result.current.setSortBy('price-desc'));
    expect(result.current.filteredActivities[0].id).toBe('exp');
  });

  it('sorts by deadline (soonest first)', () => {
    const { result } = renderHook(() => useActivities(sortActivities));
    act(() => result.current.setSortBy('deadline'));
    // expensiveActivity has deadline 2026-05-01, cheapActivity has none (Infinity)
    expect(result.current.filteredActivities[0].id).toBe('exp');
  });
});
