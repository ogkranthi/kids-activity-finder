import { Search, Bell, RefreshCw } from 'lucide-react';
import { WaitlistForm } from './WaitlistForm';

export function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>Stop missing the activities buried on town websites</h1>
        <p className="hero-subtitle">
          We scrape recreation departments, libraries, YMCAs, and community boards so you
          don&apos;t have to. One search across all local sources for kids activities in the
          Chelmsford &amp; Lowell area.
        </p>
        <div className="hero-features">
          <div className="hero-feature">
            <Search size={24} />
            <div>
              <strong>Smart Search</strong>
              <span>Filter by age, category, city, and more</span>
            </div>
          </div>
          <div className="hero-feature">
            <Bell size={24} />
            <div>
              <strong>Registration Alerts</strong>
              <span>Never miss a signup deadline</span>
            </div>
          </div>
          <div className="hero-feature">
            <RefreshCw size={24} />
            <div>
              <strong>Auto-Updated</strong>
              <span>Sources scraped daily for new listings</span>
            </div>
          </div>
        </div>
        <WaitlistForm />
      </div>
    </section>
  );
}
