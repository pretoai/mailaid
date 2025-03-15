import React from 'react';
import '../../styles/SmartSuggestions.css';

const SmartSuggestions = ({ suggestions }) => {
  // Default suggestions if none provided
  const defaultSuggestions = [
    { id: 1, type: 'person', title: 'Follow-up with David' },
    { id: 2, type: 'timeline', title: 'Project Timeline' },
    { id: 3, type: 'document', title: 'Weekly Report' }
  ];

  const displayedSuggestions = suggestions && suggestions.length > 0 ? suggestions : defaultSuggestions;

  // Get icon based on suggestion type
  const getIcon = (type) => {
    switch (type) {
      case 'person':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/>
            <path d="M5 20C5 16.6863 8.13401 14 12 14C15.866 14 19 16.6863 19 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'timeline':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'document':
      case 'report':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 4C5 2.89543 5.89543 2 7 2H17C18.1046 2 19 2.89543 19 4V20C19 21.1046 18.1046 22 17 22H7C5.89543 22 5 21.1046 5 20V4Z" stroke="currentColor" strokeWidth="2"/>
            <path d="M9 8H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M9 12H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M9 16H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      default:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M16 2V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M3 8H21" stroke="currentColor" strokeWidth="2"/>
            <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
          </svg>
        );
    }
  };

  return (
    <div className="smart-suggestions-container">
      <h2>Smart Suggestions</h2>
      
      <div className="suggestions-grid">
        {displayedSuggestions.map((suggestion) => (
          <div key={suggestion.id} className="suggestion-card">
            <div className="suggestion-icon">
              {getIcon(suggestion.type)}
            </div>
            <div className="suggestion-title">{suggestion.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SmartSuggestions;