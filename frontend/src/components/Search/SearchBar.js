import React, { useState } from 'react';
import '../../styles/SearchBar.css';

const SearchBar = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };
  
  return (
    <div className="search-bar-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-container">
          <div className="search-icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="#6B7280" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          
          <input
            type="text"
            placeholder="Search your emails naturally..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
          
          <button type="button" className="voice-search-button">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 1.25V3.75M15.875 8.125C15.875 11.7189 12.9939 14.6 9.4 14.6C5.80614 14.6 2.925 11.7189 2.925 8.125M10 14.6V18.75M6.25 18.75H13.75M10 11.875C8.48122 11.875 7.25 10.6438 7.25 9.125V4.375C7.25 2.85622 8.48122 1.625 10 1.625C11.5188 1.625 12.75 2.85622 12.75 4.375V9.125C12.75 10.6438 11.5188 11.875 10 11.875Z" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchBar;