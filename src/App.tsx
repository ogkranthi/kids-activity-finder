import { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SearchBar } from './components/SearchBar';
import { Filters } from './components/Filters';
import { ActivityCard } from './components/ActivityCard';
import { ActivityModal } from './components/ActivityModal';
import { Footer } from './components/Footer';
import { useActivities } from './hooks/useActivities';
import { useSavedActivities } from './hooks/useSavedActivities';
import { sampleActivities } from './data/sampleActivities';
import type { Activity } from './types/activity';
import './App.css';

type Tab = 'all' | 'saved';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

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

  return (
    <div className="app">
      <Header />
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
        </div>

        {activeTab === 'all' && (
          <>
            <SearchBar
              query={filters.query}
              onQueryChange={value => updateFilter('query', value)}
              resultCount={filteredActivities.length}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />

            <div className="content-layout">
              <Filters
                filters={filters}
                updateFilter={updateFilter}
                toggleCategory={toggleCategory}
                toggleCity={toggleCity}
                resetFilters={resetFilters}
                activeFilterCount={activeFilterCount}
              />

              <div className="activity-grid">
                {filteredActivities.length === 0 ? (
                  <div className="no-results">
                    <h3>No activities found</h3>
                    <p>Try adjusting your filters or search terms.</p>
                  </div>
                ) : (
                  filteredActivities.map(activity => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      isSaved={isSaved(activity.id)}
                      onToggleSave={toggleSaved}
                      onOpen={setSelectedActivity}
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
                  <h3>No saved activities yet</h3>
                  <p>Tap the ♥ on any activity to save it here.</p>
                </div>
              ) : (
                savedActivities.map(activity => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    isSaved={true}
                    onToggleSave={toggleSaved}
                    onOpen={setSelectedActivity}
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
          onToggleSave={toggleSaved}
          onClose={() => setSelectedActivity(null)}
          allActivities={sampleActivities}
          onOpen={setSelectedActivity}
        />
      )}
    </div>
  );
}

export default App;
