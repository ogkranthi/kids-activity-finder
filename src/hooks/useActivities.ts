import { useState, useMemo, useCallback } from 'react';
import { parseISO } from 'date-fns';
import type { Activity, ActivityCategory, SearchFilters } from '../types/activity';
import { AGE_RANGE } from '../utils/constants';

export type SortOption = 'default' | 'date-asc' | 'price-asc' | 'price-desc' | 'deadline';

const defaultFilters: SearchFilters = {
  query: '',
  ageRange: [AGE_RANGE.min, AGE_RANGE.max],
  categories: [],
  city: 'All Cities',
  dateRange: ['', ''],
  freeOnly: false,
};

export function useActivities(activities: Activity[]) {
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters);
  const [sortBy, setSortBy] = useState<SortOption>('default');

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

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.query) count++;
    if (filters.categories.length > 0) count += filters.categories.length;
    if (filters.ageRange[0] !== AGE_RANGE.min || filters.ageRange[1] !== AGE_RANGE.max) count++;
    if (filters.city !== 'All Cities') count++;
    if (filters.dateRange[0] || filters.dateRange[1]) count++;
    if (filters.freeOnly) count++;
    return count;
  }, [filters]);

  const filteredActivities = useMemo(() => {
    const filtered = activities.filter(activity => {
      // Text search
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

      // Age range
      if (activity.ageMax < filters.ageRange[0] || activity.ageMin > filters.ageRange[1]) {
        return false;
      }

      // Categories
      if (filters.categories.length > 0 && !filters.categories.includes(activity.category)) {
        return false;
      }

      // City
      if (filters.city !== 'All Cities' && activity.location.city !== filters.city) {
        return false;
      }

      // Date range
      if (filters.dateRange[0] && activity.schedule.endDate < filters.dateRange[0]) {
        return false;
      }
      if (filters.dateRange[1] && activity.schedule.startDate > filters.dateRange[1]) {
        return false;
      }

      // Free only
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
    resetFilters,
    activeFilterCount,
    sortBy,
    setSortBy,
  };
}
