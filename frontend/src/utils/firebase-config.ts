import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'firebase/functions';
import { getAuth, connectAuthEmulator, GoogleAuthProvider, signInWithPopup, type User } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import type { ProcessedEmail, EmailAnalysisResult } from '../types';
import { EmailAnalysis } from './email-analysis';

// Initialize Firebase with config from environment variables
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};

// Add debug logging
console.log('Initializing Firebase with config:', {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY ? '**exists**' : '**missing**',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN ? '**exists**' : '**missing**',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID ? '**exists**' : '**missing**',
});

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const functions = getFunctions(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Connect to emulators in development
if (process.env.NODE_ENV === 'development') {
  // Connect to Auth Emulator
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  
  // Connect to Functions Emulator
  connectFunctionsEmulator(functions, 'localhost', 5003);
  
  // Connect to Firestore Emulator
  connectFirestoreEmulator(db, 'localhost', 8080);
  
  // Connect to Storage Emulator
  connectStorageEmulator(storage, 'localhost', 9199);
  
  console.log('Connected to Firebase emulators');
} else {
  console.log('Running in production mode');
}

// Google Auth Provider with Gmail scopes
const googleProvider = new GoogleAuthProvider();
// Basic profile info
googleProvider.addScope('profile');
googleProvider.addScope('email');
// Gmail specific scopes
googleProvider.addScope('https://www.googleapis.com/auth/gmail.readonly'); // Read all emails
googleProvider.addScope('https://www.googleapis.com/auth/gmail.modify');   // Modify emails (labels, trash, etc.)
googleProvider.addScope('https://www.googleapis.com/auth/gmail.labels');   // Manage labels
googleProvider.addScope('https://www.googleapis.com/auth/gmail.metadata'); // Read email metadata

// Set custom parameters to specify what we're requesting access to
googleProvider.setCustomParameters({
  prompt: 'consent', // Always show consent screen
  access_type: 'offline', // Get refresh token for long term access
});

// Authentication functions
export const signInWithGoogle = async (): Promise<User> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    
    // Get the access token for Gmail API calls
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      // Store the access token for later use with Gmail API
      localStorage.setItem('gmail_access_token', credential.accessToken);
    }
    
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
export const emailAnalysis = new EmailAnalysis(functions);

export { app }; 