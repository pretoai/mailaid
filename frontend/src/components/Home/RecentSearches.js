import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/RecentSearches.css';

const RecentSearches = ({ searches }) => {
  const navigate = useNavigate();

  // Display default values if no searches available
  const defaultSearches = [
    { id: 1, query: 'Budget approval process' },
    { id: 2, query: 'Meeting notes from last week' },
    { id: 3, query: 'Contract with Acme Inc' }
  ];

  const displayedSearches = searches && searches.length > 0 ? searches : defaultSearches;

  const handleSearchClick = (query) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="recent-searches-container">
      <h2>Recent Searches</h2>
      
      <div className="searches-list">
        {displayedSearches.map((search) => (
          <div 
            key={search.id} 
            className="search-item"
            onClick={() => handleSearchClick(search.query)}
          >
            <div className="search-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="9" stroke="#9CA3AF" strokeWidth="2"/>
                <path d="M12 6V12L16 14" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="search-text">{search.query}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentSearches;