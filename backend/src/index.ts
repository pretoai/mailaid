import { initializeApp } from 'firebase-admin/app';
import { emailAnalysis } from './functions/emailAnalysis';
import { knowledgeFunctions } from './functions/knowledgeBase';
import { searchFunctions } from './functions/searchOperations';
import { userFunctions } from './functions/userManagement';

// Initialize Firebase Admin
initializeApp();

// Export functions
export const analyzeEmail = emailAnalysis;
export const users = userFunctions;
export const search = searchFunctions;
export const knowledge = knowledgeFunctions; 