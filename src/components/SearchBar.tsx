import { Search } from 'lucide-react';

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  resultCount: number;
}

export function SearchBar({ query, onQueryChange, resultCount }: SearchBarProps) {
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
      <span className="result-count">
        {resultCount} {resultCount === 1 ? 'activity' : 'activities'} found
      </span>
    </div>
  );
}
