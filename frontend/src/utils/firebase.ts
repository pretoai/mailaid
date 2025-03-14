import { initializeApp } from 'firebase/app';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getAuth, GoogleAuthProvider, signInWithPopup, User } from 'firebase/auth';
import type { FirebaseOptions } from 'firebase/app';
import { ProcessedEmail, EmailAnalysisResult } from '../types';

// Initialize Firebase with config from environment variables
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const functions = getFunctions(app);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/gmail.readonly');
googleProvider.addScope('https://www.googleapis.com/auth/gmail.modify');

// Authentication functions
export const signInWithGoogle = async (): Promise<User> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
};

export const signOut = () => auth.signOut();

// Callable functions
export const backupFunctions = {
  createBackup: httpsCallable(functions, 'backup-createBackup'),
  listBackups: httpsCallable(functions, 'backup-listBackups'),
  restoreBackup: httpsCallable(functions, 'backup-restoreBackup'),
  scheduleBackup: httpsCallable(functions, 'backup-scheduleBackup'),
  cleanupOldBackups: httpsCallable(functions, 'backup-cleanupOldBackups'),
};

export const knowledgeBase = {
  upsertEntry: httpsCallable(functions, 'knowledgeBase-upsertEntry'),
  searchEntries: httpsCallable(functions, 'knowledgeBase-searchEntries'),
  deleteEntry: httpsCallable(functions, 'knowledgeBase-deleteEntry'),
  getEntry: httpsCallable(functions, 'knowledgeBase-getEntry'),
};

export const searchOperations = {
  searchEmails: httpsCallable(functions, 'search-searchEmails'),
  getSuggestions: httpsCallable(functions, 'search-getSuggestions'),
};

export const userManagement = {
  getProfile: httpsCallable(functions, 'user-getProfile'),
  updateSettings: httpsCallable(functions, 'user-updateSettings'),
  deleteAccount: httpsCallable(functions, 'user-deleteAccount'),
};

// Email analysis functions
export const emailAnalysis = {
  analyzeEmail: async (email: ProcessedEmail): Promise<EmailAnalysisResult> => {
    try {
      const analyzeEmailFn = httpsCallable(functions, 'email-analyzeEmail');
      const result = await analyzeEmailFn(email);
      return result.data as EmailAnalysisResult;
    } catch (error) {
      console.error('Error analyzing email:', error);
      throw error;
    }
  },

  batchAnalyze: async (emails: ProcessedEmail[]): Promise<EmailAnalysisResult[]> => {
    try {
      const batchAnalyzeFn = httpsCallable(functions, 'email-batchAnalyze');
      const result = await batchAnalyzeFn({ emails });
      return result.data as EmailAnalysisResult[];
    } catch (error) {
      console.error('Error in batch analysis:', error);
      throw error;
    }
  }
}; 