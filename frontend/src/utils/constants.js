/**
 * Application constants
 */

// Navigation tabs
export const TABS = {
    DISCOVER: 'Discover',
    SEARCH: 'Search',
    VISUALIZE: 'Visualize',
    KNOWLEDGE: 'Knowledge'
  };
  
  // Knowledge base tabs
  export const KB_TABS = {
    PROJECTS: 'Projects',
    PROCESSES: 'Processes',
    REPORTS: 'Reports',
    PEOPLE: 'People'
  };
  
  // Search filters
  export const SEARCH_FILTERS = {
    TIMELINE: 'timeline',
    PEOPLE: 'people',
    TYPE: 'type'
  };
  
  // Icon types for suggestions and snapshots
  export const ICON_TYPES = {
    PERSON: 'person',
    TIMELINE: 'timeline',
    DOCUMENT: 'document',
    REPORT: 'report',
    DECISION: 'decision',
    QUESTION: 'question',
    DEADLINE: 'deadline'
  };
  
  // Routes
  export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    SEARCH: '/search',
    RELATIONSHIP: '/relationship',
    KNOWLEDGE: '/knowledge'
  };
  
  // Storage keys
  export const STORAGE_KEYS = {
    IS_AUTHENTICATED: 'isAuthenticated',
    USER_INFO: 'userInfo',
    AUTH_TOKEN: 'authToken',
    RECENT_SEARCHES: 'recentSearches',
    SMART_SUGGESTIONS: 'smartSuggestions',
    KNOWLEDGE_SNAPSHOTS: 'knowledgeSnapshots'
  };
  
  // Default data
  export const DEFAULT_DATA = {
    RECENT_SEARCHES: [
      { id: 1, query: 'Budget approval process' },
      { id: 2, query: 'Meeting notes from last week' },
      { id: 3, query: 'Contract with Acme Inc' }
    ],
    SMART_SUGGESTIONS: [
      { id: 1, type: 'person', title: 'Follow-up with David' },
      { id: 2, type: 'timeline', title: 'Project Timeline' },
      { id: 3, type: 'document', title: 'Weekly Report' }
    ],
    KNOWLEDGE_SNAPSHOTS: [
      { id: 1, type: 'decision', title: '3 pending decisions requiring your input' },
      { id: 2, type: 'question', title: '5 unanswered questions from your team' },
      { id: 3, type: 'deadline', title: 'Project X deadline changed to June 10' }
    ]
  };