import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../Search/SearchBar';
import RecentSearches from './RecentSearches';
import SmartSuggestions from './SmartSuggestions';
import KnowledgeSnapshot from './KnowledgeSnapshot';
import TabBar from '../Common/TabBar';
import '../../styles/Home.css';

const Home = () => {
  const navigate = useNavigate();
  const [recentSearches, setRecentSearches] = useState([]);
  const [smartSuggestions, setSmartSuggestions] = useState([]);
  const [knowledgeSnapshots, setKnowledgeSnapshots] = useState([]);
  const [activeTab, setActiveTab] = useState('Discover');

  useEffect(() => {
    // Fetch data from Chrome storage
    chrome.storage.local.get(['recentSearches', 'smartSuggestions', 'knowledgeSnapshots'], (result) => {
      if (result.recentSearches) setRecentSearches(result.recentSearches);
      if (result.smartSuggestions) setSmartSuggestions(result.smartSuggestions);
      if (result.knowledgeSnapshots) setKnowledgeSnapshots(result.knowledgeSnapshots);
    });
  }, []);

  const handleSearch = (query) => {
    // Save search query to recent searches
    const updatedSearches = [
      { 
        id: Date.now(),
        query,
        timestamp: new Date().toISOString()
      },
      ...recentSearches.slice(0, 2) // Keep only the 3 most recent searches
    ];
    
    // Update storage
    chrome.storage.local.set({ recentSearches: updatedSearches });
    
    // Navigate to search results
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="home-container">
      <SearchBar onSearch={handleSearch} />
      
      <TabBar 
        tabs={['Discover', 'Search', 'Visualize', 'Knowledge']} 
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
      
      <RecentSearches searches={recentSearches} />
      
      <SmartSuggestions suggestions={smartSuggestions} />
      
      <KnowledgeSnapshot snapshots={knowledgeSnapshots} />
    </div>
  );
};

export default Home;