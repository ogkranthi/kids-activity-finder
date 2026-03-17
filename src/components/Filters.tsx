import type { ActivityCategory, SearchFilters } from '../types/activity';
import { CATEGORY_CONFIG, CITIES, AGE_RANGE } from '../utils/constants';

interface FiltersProps {
  filters: SearchFilters;
  updateFilter: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void;
  toggleCategory: (category: ActivityCategory) => void;
  toggleCity: (city: string) => void;
  resetFilters: () => void;
  activeFilterCount: number;
  isOpen?: boolean;
}

export function Filters({
  filters,
  updateFilter,
  toggleCategory,
  toggleCity,
  resetFilters,
  activeFilterCount,
  isOpen,
}: FiltersProps) {
  const categories = Object.keys(CATEGORY_CONFIG) as ActivityCategory[];
  const cityOptions = CITIES.filter(c => c !== 'All Cities');

  return (
    <aside className={`filters${isOpen === false ? ' filters-collapsed' : ''}`}>
      <div className="filters-header">
        <h3>
          Filters
          {activeFilterCount > 0 && (
            <span className="filter-count-badge">{activeFilterCount}</span>
          )}
        </h3>
        {activeFilterCount > 0 && (
          <button className="clear-filters" onClick={resetFilters}>
            Clear all
          </button>
        )}
      </div>

      {/* Quick Filters */}
      <div className="filter-section">
        <h4>Quick Filters</h4>
        <div className="quick-filter-pills">
          {(['none', 'this-week', 'this-weekend'] as const).map(qf => (
            <button
              key={qf}
              className={`quick-pill${filters.quickFilter === qf ? ' active' : ''}`}
              onClick={() => updateFilter('quickFilter', qf)}
            >
              {qf === 'none' ? 'All' : qf === 'this-week' ? '📅 This Week' : '🌟 This Weekend'}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="filter-section">
        <h4>Category</h4>
        <div className="category-pills">
          {categories.map(cat => {
            const config = CATEGORY_CONFIG[cat];
            const isActive = filters.categories.includes(cat);
            return (
              <button
                key={cat}
                className={`category-pill ${isActive ? 'active' : ''}`}
                style={isActive ? { backgroundColor: config.color, borderColor: config.color } : {}}
                onClick={() => toggleCategory(cat)}
              >
                {config.icon} {config.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Age Range */}
      <div className="filter-section">
        <h4>Age Range</h4>
        <div className="age-slider-group">
          <label>
            Min: {filters.ageRange[0]}
            <input
              type="range"
              min={AGE_RANGE.min}
              max={AGE_RANGE.max}
              value={filters.ageRange[0]}
              onChange={e =>
                updateFilter('ageRange', [Number(e.target.value), filters.ageRange[1]])
              }
            />
          </label>
          <label>
            Max: {filters.ageRange[1]}
            <input
              type="range"
              min={AGE_RANGE.min}
              max={AGE_RANGE.max}
              value={filters.ageRange[1]}
              onChange={e =>
                updateFilter('ageRange', [filters.ageRange[0], Number(e.target.value)])
              }
            />
          </label>
        </div>
      </div>

      {/* City chips (multi-select) */}
      <div className="filter-section">
        <h4>City</h4>
        <div className="city-chips">
          {cityOptions.map(city => {
            const active = filters.cities.includes(city);
            return (
              <button
                key={city}
                className={`city-chip${active ? ' active' : ''}`}
                onClick={() => toggleCity(city)}
              >
                {city}
              </button>
            );
          })}
        </div>
        {filters.cities.length > 0 && (
          <button className="clear-filters" style={{ marginTop: '0.5rem', fontSize: '0.75rem' }} onClick={() => updateFilter('cities', [])}>
            Clear cities
          </button>
        )}
      </div>

      {/* Date Range */}
      <div className="filter-section">
        <h4>Date Range</h4>
        <div className="date-range-group">
          <label>
            From
            <input
              type="date"
              className="date-input"
              value={filters.dateRange[0]}
              onChange={e => updateFilter('dateRange', [e.target.value, filters.dateRange[1]])}
            />
          </label>
          <label>
            To
            <input
              type="date"
              className="date-input"
              value={filters.dateRange[1]}
              min={filters.dateRange[0] || undefined}
              onChange={e => updateFilter('dateRange', [filters.dateRange[0], e.target.value])}
            />
          </label>
        </div>
      </div>

      <div className="filter-section">
        <label className="free-only-label">
          <input
            type="checkbox"
            checked={filters.freeOnly}
            onChange={e => updateFilter('freeOnly', e.target.checked)}
          />
          Free activities only
        </label>
      </div>
    </aside>
  );
}
