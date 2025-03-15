import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SearchBar from './SearchBar';
import SmartSummary from './SmartSummary';
import '../../styles/SearchResults.css';

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [activeFilter, setActiveFilter] = useState(null);
  
  useEffect(() => {
    // Get query from URL
    const searchParams = new URLSearchParams(location.search);
    const searchQuery = searchParams.get('q');
    
    if (searchQuery) {
      setQuery(searchQuery);
      fetchSearchResults(searchQuery);
    }
  }, [location.search]);
  
  const fetchSearchResults = (searchQuery) => {
    // Mock data for demonstration
    if (searchQuery.toLowerCase().includes('budget')) {
      setResults([
        {
          id: 1,
          type: 'email',
          title: 'Updated Budget Approval Process for Q2',
          date: 'Mar 15',
          participants: ['Sarah', 'Tom', 'You'],
          details: [
            'Contains current approval template',
            'Referenced in 8 other conversations'
          ]
        },
        {
          id: 2,
          type: 'email',
          title: 'Changes to Budget Approval Workflow',
          date: 'Feb 28',
          participants: ['Finance Team'],
          details: [
            'Mentioned new approval requirements',
            'Started discussion about process update'
          ]
        }
      ]);
    } else {
      setResults([]);
    }
  };
  
  const handleSearch = (searchQuery) => {
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };
  
  const handleFilterClick = (filter) => {
    setActiveFilter(activeFilter === filter ? null : filter);
  };
  
  const handleVisualize = () => {
    if (query.toLowerCase().includes('budget')) {
      navigate('/relationship');
    }
  };
  
  return (
    <div className="search-results-container">
      <SearchBar onSearch={handleSearch} initialQuery={query} />
      
      <div className="results-count">
        Results: {results.length > 0 ? `${results.length * 12} emails & ${results.length * 4} attachments` : '0 results'}
      </div>
      
      {results.length > 0 && (
        <SmartSummary 
          query={query}
          summary={`The budget approval process requires sign-off from Finance (Sarah) and then final approval from Tom. Most recent template was shared on March 3rd.`}
        />
      )}
      
      <div className="filters-container">
        <span>Filters:</span>
        <button 
          className={`filter-button ${activeFilter === 'timeline' ? 'active' : ''}`}
          onClick={() => handleFilterClick('timeline')}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M8 4V8L10 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Timeline
        </button>
        
        <button 
          className={`filter-button ${activeFilter === 'people' ? 'active' : ''}`}
          onClick={() => handleFilterClick('people')}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M3 14C3 11.7909 5.23858 10 8 10C10.7614 10 13 11.7909 13 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          People
        </button>
        
        <button 
          className={`filter-button ${activeFilter === 'type' ? 'active' : ''}`}
          onClick={() => handleFilterClick('type')}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 2C3 1.44772 3.44772 1 4 1H12C12.5523 1 13 1.44772 13 2V14C13 14.5523 12.5523 15 12 15H4C3.44772 15 3 14.5523 3 14V2Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M5 5H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 11H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Type
        </button>
      </div>
      
      <div className="results-list">
        {results.map((result) => (
          <div key={result.id} className="result-card">
            <div className="result-type">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1.5 3.5C1.5 2.39543 2.39543 1.5 3.5 1.5H12.5C13.6046 1.5 14.5 2.39543 14.5 3.5V12.5C14.5 13.6046 13.6046 14.5 12.5 14.5H3.5C2.39543 14.5 1.5 13.6046 1.5 12.5V3.5Z" stroke="#4F46E5" strokeWidth="1.5"/>
                <path d="M14 4L8 8.5L2 4" stroke="#4F46E5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Email Thread
            </div>
            
            <div className="result-date">({result.date}) - {result.participants.join(', ')}</div>
            
            <h3 className="result-title">"{result.title}"</h3>
            
            <ul className="result-details">
              {result.details.map((detail, index) => (
                <li key={index}>{detail}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      
      <div className="search-actions">
        <button className="action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 2C3 1.44772 3.44772 1 4 1H12C12.5523 1 13 1.44772 13 2V14C13 14.5523 12.5523 15 12 15H4C3.44772 15 3 14.5523 3 14V2Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M5 5H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 11H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Save Search
        </button>
        
        <button className="action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 8C14 11.3137 11.3137 14 8 14C4.68629 14 2 11.3137 2 8C2 4.68629 4.68629 2 8 2C11.3137 2 14 4.68629 14 8Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M14 8H12M2 8H4M8 14V12M8 2V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Refine
        </button>
        
        <button className="action-button" onClick={handleVisualize}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 12H2M12 8H4M14 4H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Visualize
        </button>
      </div>
    </div>
  );
};

export default SearchResults;