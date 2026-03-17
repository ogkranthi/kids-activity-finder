import { useState, useMemo, useCallback, useEffect } from 'react';
import { parseISO, startOfWeek, endOfWeek, nextFriday, nextSunday, isWithinInterval, startOfDay } from 'date-fns';
import type { Activity, ActivityCategory, SearchFilters } from '../types/activity';
import { AGE_RANGE } from '../utils/constants';

export type SortOption = 'default' | 'date-asc' | 'price-asc' | 'price-desc' | 'deadline';

const defaultFilters: SearchFilters = {
  query: '',
  ageRange: [AGE_RANGE.min, AGE_RANGE.max],
  categories: [],
  cities: [],
  dateRange: ['', ''],
  freeOnly: false,
  quickFilter: 'none',
};

// --- URL helpers ---
function filtersToParams(filters: SearchFilters, sortBy: SortOption): URLSearchParams {
  const p = new URLSearchParams();
  if (filters.query) p.set('q', filters.query);
  if (filters.ageRange[0] !== AGE_RANGE.min) p.set('ageMin', String(filters.ageRange[0]));
  if (filters.ageRange[1] !== AGE_RANGE.max) p.set('ageMax', String(filters.ageRange[1]));
  if (filters.categories.length) p.set('cat', filters.categories.join(','));
  if (filters.cities.length) p.set('cities', filters.cities.join(','));
  if (filters.dateRange[0]) p.set('from', filters.dateRange[0]);
  if (filters.dateRange[1]) p.set('to', filters.dateRange[1]);
  if (filters.freeOnly) p.set('free', '1');
  if (filters.quickFilter !== 'none') p.set('quick', filters.quickFilter);
  if (sortBy !== 'default') p.set('sort', sortBy);
  return p;
}

function paramsToFilters(p: URLSearchParams): { filters: SearchFilters; sortBy: SortOption } {
  return {
    filters: {
      query: p.get('q') ?? '',
      ageRange: [
        Number(p.get('ageMin') ?? AGE_RANGE.min),
        Number(p.get('ageMax') ?? AGE_RANGE.max),
      ],
      categories: p.get('cat') ? (p.get('cat')!.split(',') as ActivityCategory[]) : [],
      cities: p.get('cities') ? p.get('cities')!.split(',') : [],
      dateRange: [p.get('from') ?? '', p.get('to') ?? ''],
      freeOnly: p.get('free') === '1',
      quickFilter: (p.get('quick') as SearchFilters['quickFilter']) ?? 'none',
    },
    sortBy: (p.get('sort') as SortOption) ?? 'default',
  };
}

function getWeekendRange(): [string, string] {
  const today = new Date();
  const fri = nextFriday(startOfDay(today));
  const sun = nextSunday(fri);
  return [fri.toISOString().slice(0, 10), sun.toISOString().slice(0, 10)];
}

function getThisWeekRange(): [string, string] {
  const today = startOfDay(new Date());
  const start = startOfWeek(today, { weekStartsOn: 1 });
  const end = endOfWeek(today, { weekStartsOn: 1 });
  return [start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)];
}

export function useActivities(activities: Activity[]) {
  const initial = useMemo(() => {
    const p = new URLSearchParams(window.location.search);
    return paramsToFilters(p);
  }, []);

  const [filters, setFilters] = useState<SearchFilters>(initial.filters);
  const [sortBy, setSortBy] = useState<SortOption>(initial.sortBy);

  // Sync URL
  useEffect(() => {
    const p = filtersToParams(filters, sortBy);
    const qs = p.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', newUrl);
  }, [filters, sortBy]);

  const updateFilter = useCallback(<K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleCategory = useCallback((category: ActivityCategory) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category],
    }));
  }, []);

  const toggleCity = useCallback((city: string) => {
    setFilters(prev => ({
      ...prev,
      cities: prev.cities.includes(city)
        ? prev.cities.filter(c => c !== city)
        : [...prev.cities, city],
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
    setSortBy('default');
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.query) count++;
    if (filters.categories.length > 0) count += filters.categories.length;
    if (filters.ageRange[0] !== AGE_RANGE.min || filters.ageRange[1] !== AGE_RANGE.max) count++;
    if (filters.cities.length) count += filters.cities.length;
    if (filters.dateRange[0] || filters.dateRange[1]) count++;
    if (filters.freeOnly) count++;
    if (filters.quickFilter !== 'none') count++;
    return count;
  }, [filters]);

  const filteredActivities = useMemo(() => {
    // Resolve quick filter date range
    let effectiveFrom = filters.dateRange[0];
    let effectiveTo = filters.dateRange[1];
    if (filters.quickFilter === 'this-week') {
      [effectiveFrom, effectiveTo] = getThisWeekRange();
    } else if (filters.quickFilter === 'this-weekend') {
      [effectiveFrom, effectiveTo] = getWeekendRange();
    }

    const filtered = activities.filter(activity => {
      if (filters.query) {
        const q = filters.query.toLowerCase();
        const searchable = [
          activity.title,
          activity.description,
          activity.provider,
          ...activity.tags,
        ].join(' ').toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      if (activity.ageMax < filters.ageRange[0] || activity.ageMin > filters.ageRange[1]) {
        return false;
      }

      if (filters.categories.length > 0 && !filters.categories.includes(activity.category)) {
        return false;
      }

      if (filters.cities.length > 0 && !filters.cities.includes(activity.location.city)) {
        return false;
      }

      // Date range / quick filter
      if (effectiveFrom || effectiveTo) {
        const start = parseISO(activity.schedule.startDate);
        const end = parseISO(activity.schedule.endDate);
        const rangeStart = effectiveFrom ? parseISO(effectiveFrom) : null;
        const rangeEnd = effectiveTo ? parseISO(effectiveTo) : null;

        // Activity must overlap with the filter range
        if (rangeStart && end < rangeStart) return false;
        if (rangeEnd && start > rangeEnd) return false;

        if (filters.quickFilter !== 'none' && rangeStart && rangeEnd) {
          // For quick filters, check if activity has sessions within the range
          const overlaps = isWithinInterval(start, { start: rangeStart, end: rangeEnd }) ||
            isWithinInterval(end, { start: rangeStart, end: rangeEnd }) ||
            (start <= rangeStart && end >= rangeEnd);
          if (!overlaps) return false;
        }
      }

      if (filters.freeOnly && activity.registration.fee > 0) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return parseISO(a.schedule.startDate).getTime() - parseISO(b.schedule.startDate).getTime();
        case 'price-asc':
          return a.registration.fee - b.registration.fee;
        case 'price-desc':
          return b.registration.fee - a.registration.fee;
        case 'deadline': {
          const dA = a.registration.deadline ? parseISO(a.registration.deadline).getTime() : Infinity;
          const dB = b.registration.deadline ? parseISO(b.registration.deadline).getTime() : Infinity;
          return dA - dB;
        }
        default:
          return 0;
      }
    });
  }, [activities, filters, sortBy]);

  return {
    filteredActivities,
    filters,
    updateFilter,
    toggleCategory,
    toggleCity,
    resetFilters,
    activeFilterCount,
    sortBy,
    setSortBy,
  };
}
