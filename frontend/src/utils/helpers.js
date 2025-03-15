/**
 * Helper functions for the application
 */

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @param {boolean} includeTime - Whether to include time
 * @returns {string} Formatted date string
 */
export const formatDate = (date, includeTime = false) => {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    try {
      if (includeTime) {
        return dateObj.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric'
        });
      }
      
      return dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };
  
  /**
   * Truncate text to a specified length
   * @param {string} text - Text to truncate
   * @param {number} maxLength - Maximum length
   * @returns {string} Truncated text
   */
  export const truncateText = (text, maxLength = 100) => {
    if (!text || text.length <= maxLength) return text;
    
    return `${text.substring(0, maxLength)}...`;
  };
  
  /**
   * Get initials from name
   * @param {string} name - Full name
   * @returns {string} Initials
   */
  export const getInitials = (name) => {
    if (!name) return '';
    
    const names = name.split(' ');
    
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }
    
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };
  
  /**
   * Save data to Chrome storage
   * @param {Object} data - Data to save
   * @returns {Promise<void>}
   */
  export const saveToStorage = (data) => {
    return new Promise((resolve) => {
      chrome.storage.local.set(data, () => {
        resolve();
      });
    });
  };
  
  /**
   * Get data from Chrome storage
   * @param {Array|string} keys - Keys to retrieve
   * @returns {Promise<Object>} Retrieved data
   */
  export const getFromStorage = (keys) => {
    return new Promise((resolve) => {
      chrome.storage.local.get(keys, (result) => {
        resolve(result);
      });
    });
  };
  
  /**
   * Add a new search to recent searches
   * @param {string} query - Search query
   * @param {Array} existingSearches - Existing recent searches
   * @param {number} maxCount - Maximum number of searches to keep
   * @returns {Array} Updated recent searches
   */
  export const addToRecentSearches = (query, existingSearches = [], maxCount = 3) => {
    // Check if search already exists (case insensitive)
    const index = existingSearches.findIndex(
      (s) => s.query.toLowerCase() === query.toLowerCase()
    );
    
    // Create new search object
    const newSearch = {
      id: Date.now(),
      query,
      timestamp: new Date().toISOString()
    };
    
    let updatedSearches;
    
    if (index !== -1) {
      // Remove existing search and add new one at the beginning
      updatedSearches = [
        newSearch,
        ...existingSearches.slice(0, index),
        ...existingSearches.slice(index + 1)
      ];
    } else {
      // Add new search at the beginning
      updatedSearches = [newSearch, ...existingSearches];
    }
    
    // Limit to maxCount
    return updatedSearches.slice(0, maxCount);
  };