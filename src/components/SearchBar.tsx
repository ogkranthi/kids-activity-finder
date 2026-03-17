import { Search, ArrowUpDown, SlidersHorizontal } from 'lucide-react';
import type { SortOption } from '../hooks/useActivities';

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  resultCount: number;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onToggleFilters?: () => void;
  filtersOpen?: boolean;
  activeFilterCount?: number;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Default order' },
  { value: 'date-asc', label: 'Date (soonest first)' },
  { value: 'price-asc', label: 'Price (low to high)' },
  { value: 'price-desc', label: 'Price (high to low)' },
  { value: 'deadline', label: 'Registration deadline' },
];

export function SearchBar({ query, onQueryChange, resultCount, sortBy, onSortChange, onToggleFilters, filtersOpen, activeFilterCount }: SearchBarProps) {
  return (
    <div className="search-bar">
      <div className="search-input-wrapper">
        <Search className="search-icon" size={20} />
        <input
          type="text"
          className="search-input"
          placeholder="Search activities, providers, tags..."
          value={query}
          onChange={e => onQueryChange(e.target.value)}
        />
      </div>

      <div className="sort-wrapper">
        <ArrowUpDown size={16} className="sort-icon" />
        <select
          className="sort-select"
          value={sortBy}
          onChange={e => onSortChange(e.target.value as SortOption)}
        >
          {SORT_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {onToggleFilters && (
        <button
          className={`filter-toggle-btn${filtersOpen ? ' active' : ''}`}
          onClick={onToggleFilters}
          aria-label="Toggle filters"
        >
          <SlidersHorizontal size={16} />
          Filters
          {(activeFilterCount ?? 0) > 0 && (
            <span className="tab-count">{activeFilterCount}</span>
          )}
        </button>
      )}

      <span className="result-count">
        {resultCount} {resultCount === 1 ? 'activity' : 'activities'} found
      </span>
    </div>
  );
}
