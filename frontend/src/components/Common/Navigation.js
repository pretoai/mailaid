import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../Auth/AuthContext';
import '../../styles/Navigation.css';

const Navigation = () => {
  const { logout, user } = useContext(AuthContext);
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getTitle = () => {
    const path = location.pathname;
    
    switch (path) {
      case '/':
        return '';
      case '/search':
        return 'Search Results';
      case '/relationship':
        return 'Relationship View';
      case '/knowledge':
        return 'Knowledge Base';
      default:
        return '';
    }
  };

  // Hide navigation on login page
  if (location.pathname === '/login') {
    return null;
  }

  // Only show title on non-home pages
  const showTitle = location.pathname !== '/';
  
  return (
    <div className="navigation-container">
      {showTitle && (
        <div className="navigation-title">
          <h1>{getTitle()}</h1>
        </div>
      )}
      
      {/* Only show profile on home page */}
      {!showTitle && user && (
        <div className="user-profile">
          <div className="user-avatar">
            {user.picture ? (
              <img src={user.picture} alt={user.name} />
            ) : (
              <div className="avatar-placeholder">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
          </div>
          <div className="user-name">{user.name}</div>
          <button className="logout-button" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      )}
      
      {showTitle && (
        <div className="back-button">
          <Link to="/">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Home
          </Link>
        </div>
      )}
    </div>
  );
};

export default Navigation;