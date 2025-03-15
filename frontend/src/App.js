import React, { useState, useEffect } from 'react';
import { MemoryRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Components
import Login from './components/Auth/Login';
import Home from './components/Home/Home';
import SearchResults from './components/Search/SearchResults';
import RelationshipView from './components/Relationship/RelationshipView';
import KnowledgeBase from './components/Knowledge/KnowledgeBase';
import Navigation from './components/Common/Navigation';

// Context
import { AuthProvider } from './components/Auth/AuthContext';

// Styles
import './styles/App.css';
import './styles/Popup.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated
    chrome.storage.local.get(['isAuthenticated'], (result) => {
      setIsAuthenticated(result.isAuthenticated || false);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <AuthProvider>
      <Router initialEntries={['/']}>
        <div className="app-container">
          {isAuthenticated && <Navigation />}
          <div className="app-content">
            <Routes>
              <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
              <Route path="/" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
              <Route path="/search" element={isAuthenticated ? <SearchResults /> : <Navigate to="/login" />} />
              <Route path="/relationship" element={isAuthenticated ? <RelationshipView /> : <Navigate to="/login" />} />
              <Route path="/knowledge" element={isAuthenticated ? <KnowledgeBase /> : <Navigate to="/login" />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;