import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for authentication when component mounts
    chrome.storage.local.get(['isAuthenticated', 'userInfo', 'authToken'], (result) => {
      if (result.isAuthenticated && result.userInfo) {
        setIsAuthenticated(true);
        setUser(result.userInfo);
        setAuthToken(result.authToken);
      }
      setLoading(false);
    });
  }, []);

  const login = () => {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action: 'authenticate' }, (response) => {
        if (response && response.success) {
          setUser(response.userInfo);
          setIsAuthenticated(true);
          resolve(response.userInfo);
        } else {
          reject(response.error || new Error('Authentication failed'));
        }
      });
    });
  };

  const logout = () => {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action: 'signOut', token: authToken }, (response) => {
        if (response && response.success) {
          setUser(null);
          setAuthToken(null);
          setIsAuthenticated(false);
          resolve();
        } else {
          reject(response.error || new Error('Sign out failed'));
        }
      });
    });
  };

  return (
    <AuthContext.Provider 
      value={{
        isAuthenticated,
        user,
        loading,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};