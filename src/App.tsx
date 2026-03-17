import { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SearchBar } from './components/SearchBar';
import { Filters } from './components/Filters';
import { ActivityCard } from './components/ActivityCard';
import { ActivityModal } from './components/ActivityModal';
import { SkeletonGrid } from './components/SkeletonCard';
import { Footer } from './components/Footer';
import { useActivities } from './hooks/useActivities';
import { useSavedActivities } from './hooks/useSavedActivities';
import { useKeyboardNav } from './hooks/useKeyboardNav';
import { useAnalytics } from './hooks/useAnalytics';
import { sampleActivities } from './data/sampleActivities';
import type { Activity } from './types/activity';
import './App.css';

type Tab = 'all' | 'saved';

const LAST_SCRAPED = '2026-03-15T08:00:00Z';

function useDarkMode() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('kf_dark');
    if (saved !== null) return saved === '1';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('kf_dark', dark ? '1' : '0');
  }, [dark]);

  return { dark, toggleDark: () => setDark(d => !d) };
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const scrollTargetRef = useRef<HTMLDivElement>(null);
  const { dark, toggleDark } = useDarkMode();

  // Simulate async data load
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const {
    filteredActivities,
    filters,
    updateFilter,
    toggleCategory,
    toggleCity,
    resetFilters,
    activeFilterCount,
    sortBy,
    setSortBy,
  } = useActivities(sampleActivities);

  const { isSaved, toggleSaved, savedCount } = useSavedActivities();
  const savedActivities = sampleActivities.filter(a => isSaved(a.id));

  const analytics = useAnalytics();

  // Track page view once on mount
  useEffect(() => { analytics.trackPageView(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { gridRef } = useKeyboardNav({
    activities: activeTab === 'saved' ? savedActivities : filteredActivities,
    onOpen: setSelectedActivity,
    isModalOpen: !!selectedActivity,
  });

  const handleQueryChange = (value: string) => {
    updateFilter('query', value);
    if (value) {
      analytics.trackSearch(value, filteredActivities.length);
      if (scrollTargetRef.current) {
        setTimeout(() => {
          scrollTargetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  };

  const handleCardOpen = (activity: Activity) => {
    analytics.trackCardOpen(activity.id, activity.title);
    setSelectedActivity(activity);
  };

  const handleToggleSave = (id: string) => {
    analytics.trackSaveToggle(id, !isSaved(id));
    toggleSaved(id);
  };

  const lastUpdated = new Date(LAST_SCRAPED).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className="app">
      <Header dark={dark} onToggleDark={toggleDark} />
      <HeroSection />

      <main className="main-content">
        <div className="tab-bar">
          <button
            className={`tab-btn${activeTab === 'all' ? ' active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Activities
          </button>
          <button
            className={`tab-btn${activeTab === 'saved' ? ' active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            Saved
            {savedCount > 0 && <span className="tab-count">{savedCount}</span>}
          </button>
          <span className="last-updated">Last updated: {lastUpdated}</span>
        </div>

        {activeTab === 'all' && (
          <>
            <SearchBar
              query={filters.query}
              onQueryChange={handleQueryChange}
              resultCount={filteredActivities.length}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onToggleFilters={() => setFiltersOpen(o => !o)}
              filtersOpen={filtersOpen}
              activeFilterCount={activeFilterCount}
            />

            <div className={`content-layout${filtersOpen ? ' filters-visible' : ''}`} ref={scrollTargetRef}>
              <Filters
                filters={filters}
                updateFilter={updateFilter}
                toggleCategory={toggleCategory}
                toggleCity={toggleCity}
                resetFilters={resetFilters}
                activeFilterCount={activeFilterCount}
                isOpen={filtersOpen}
              />

              <div className="activity-grid" ref={gridRef}>
                {isLoading ? (
                  <SkeletonGrid count={6} />
                ) : filteredActivities.length === 0 ? (
                  <div className="no-results">
                    <div className="empty-illustration">🔍</div>
                    <h3>No activities found</h3>
                    <p>Try adjusting your filters or search terms.</p>
                    {activeFilterCount > 0 && (
                      <button className="register-btn" style={{ marginTop: '1rem' }} onClick={resetFilters}>
                        Clear all filters
                      </button>
                    )}
                  </div>
                ) : (
                  filteredActivities.map(activity => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      isSaved={isSaved(activity.id)}
                      onToggleSave={handleToggleSave}
                      onOpen={handleCardOpen}
                    />
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'saved' && (
          <div className="content-layout saved-view">
            <div className="activity-grid">
              {savedActivities.length === 0 ? (
                <div className="no-results">
                  <div className="empty-illustration">🩷</div>
                  <h3>No saved activities yet</h3>
                  <p>Tap the ♥ on any activity to save it here.</p>
                </div>
              ) : (
                savedActivities.map(activity => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    isSaved={true}
                    onToggleSave={handleToggleSave}
                    onOpen={handleCardOpen}
                  />
                ))
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />

      {selectedActivity && (
        <ActivityModal
          activity={selectedActivity}
          isSaved={isSaved(selectedActivity.id)}
          onToggleSave={handleToggleSave}
          onClose={() => setSelectedActivity(null)}
          allActivities={sampleActivities}
          onOpen={handleCardOpen}
        />
      )}
    </div>
  );
}

export default App;
