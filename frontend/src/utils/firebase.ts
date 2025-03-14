import { initializeApp } from 'firebase/app';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getAuth } from 'firebase/auth';
import { ProcessedEmail, EmailAnalysisResult } from '../types';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const functions = getFunctions(app);
const auth = getAuth(app);

// Email analysis functions
export const emailAnalysis = {
  analyzeEmail: async (email: ProcessedEmail): Promise<EmailAnalysisResult> => {
    try {
      const analyzeEmailFn = httpsCallable(functions, 'analyzeEmail-analyzeNewEmail');
      const result = await analyzeEmailFn(email);
      return result.data as EmailAnalysisResult;
    } catch (error) {
      console.error('Error analyzing email:', error);
      throw error;
    }
  },

  batchAnalyze: async (emails: ProcessedEmail[]): Promise<EmailAnalysisResult[]> => {
    try {
      const batchAnalyzeFn = httpsCallable(functions, 'analyzeEmail-batchAnalyze');
      const result = await batchAnalyzeFn({ emails });
      return result.data as EmailAnalysisResult[];
    } catch (error) {
      console.error('Error in batch analysis:', error);
      throw error;
    }
  }
};

export { auth }; 