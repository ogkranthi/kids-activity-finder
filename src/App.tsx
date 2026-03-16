import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SearchBar } from './components/SearchBar';
import { Filters } from './components/Filters';
import { ActivityCard } from './components/ActivityCard';
import { Footer } from './components/Footer';
import { useActivities } from './hooks/useActivities';
import { sampleActivities } from './data/sampleActivities';
import './App.css';

function App() {
  const {
    filteredActivities,
    filters,
    updateFilter,
    toggleCategory,
    resetFilters,
    activeFilterCount,
  } = useActivities(sampleActivities);

  return (
    <div className="app">
      <Header />
      <HeroSection />

      <main className="main-content">
        <SearchBar
          query={filters.query}
          onQueryChange={value => updateFilter('query', value)}
          resultCount={filteredActivities.length}
        />

        <div className="content-layout">
          <Filters
            filters={filters}
            updateFilter={updateFilter}
            toggleCategory={toggleCategory}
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
                <ActivityCard key={activity.id} activity={activity} />
              ))
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
