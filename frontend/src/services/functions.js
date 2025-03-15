import { httpsCallable } from 'firebase/functions';
import { functions } from '../config/firebase';

// Email-related functions
export const getRecentEmails = () => httpsCallable(functions, 'getRecentEmails');
export const searchEmails = (query) => httpsCallable(functions, 'searchEmails')({ query });
export const processEmail = (emailId) => httpsCallable(functions, 'processEmail')({ emailId });

// Knowledge base functions
export const getKnowledgeBase = () => httpsCallable(functions, 'getKnowledgeBase');
export const updateKnowledgeBase = (data) => httpsCallable(functions, 'updateKnowledgeBase')(data);
export const searchKnowledgeBase = (query) => httpsCallable(functions, 'searchKnowledgeBase')({ query });

// Relationship mapping functions
export const getRelationshipMap = (email) => httpsCallable(functions, 'getRelationshipMap')({ email });
export const updateRelationshipMap = (data) => httpsCallable(functions, 'updateRelationshipMap')(data);

// Smart suggestions functions
export const getSmartSuggestions = () => httpsCallable(functions, 'getSmartSuggestions');
export const generateSuggestion = (context) => httpsCallable(functions, 'generateSuggestion')(context);

// Analytics and tracking functions
export const trackUserAction = (action) => httpsCallable(functions, 'trackUserAction')({ action });
export const getAnalytics = (params) => httpsCallable(functions, 'getAnalytics')(params); 