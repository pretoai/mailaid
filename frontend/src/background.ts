import { initializeApp, FirebaseOptions } from 'firebase/app';
import { 
  getAuth, 
  signInWithCredential, 
  GoogleAuthProvider,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  onSnapshot,
  DocumentData,
  QuerySnapshot,
  query,
  where
} from 'firebase/firestore';

interface UserSettings {
  enableNotifications: boolean;
  enableAnalytics: boolean;
}

interface EmailData {
  id: string;
  content: string;
  subject?: string;
  from?: string;
  to?: string[];
  date?: string;
}

interface EmailAnalysis {
  topics: string[];
  sentiment: {
    score: number;
    magnitude: number;
  };
  entities: Array<{
    name: string;
    type: string;
    salience?: number;
  }>;
  actionItems: string[];
  emailId: string;
  userId?: string;
  timestamp: Date;
}

interface MessageResponse {
  success: boolean;
  user?: User;
  analysis?: EmailAnalysis;
  error?: string;
}

// Initialize Firebase with proper config type
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Handle extension installation
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason === 'install') {
    // Open welcome page
    chrome.tabs.create({
      url: chrome.runtime.getURL('welcome.html')
    });
  }
});

// Handle authentication
async function authenticateUser(): Promise<User> {
  try {
    const token = await new Promise<string>((resolve, reject) => {
      chrome.identity.getAuthToken({ interactive: true }, (token) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else if (!token) {
          reject(new Error('Failed to get auth token'));
        } else {
          resolve(token);
        }
      });
    });

    const credential = GoogleAuthProvider.credential(null, token);
    const userCredential = await signInWithCredential(auth, credential);

    // Store user data
    const userDoc = doc(db, 'users', userCredential.user.uid);
    await setDoc(userDoc, {
      email: userCredential.user.email,
      lastLogin: new Date(),
      settings: {
        enableNotifications: true,
        enableAnalytics: true
      }
    }, { merge: true });

    return userCredential.user;
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
}

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((message: { type: string; data?: any }, sender, sendResponse: (response: MessageResponse) => void) => {
  switch (message.type) {
    case 'AUTHENTICATE':
      authenticateUser()
        .then(user => sendResponse({ success: true, user }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true; // Keep channel open for async response

    case 'ANALYZE_EMAIL':
      analyzeEmail(message.data as EmailData)
        .then(analysis => sendResponse({ success: true, analysis }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true;

    case 'UPDATE_SETTINGS':
      updateUserSettings(message.data as UserSettings)
        .then(() => sendResponse({ success: true }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true;
  }
});

// Email analysis function
async function analyzeEmail(emailData: EmailData): Promise<EmailAnalysis> {
  try {
    // Process email content
    const analysis: EmailAnalysis = {
      topics: extractTopics(emailData.content),
      sentiment: analyzeSentiment(emailData.content),
      entities: extractEntities(emailData.content),
      actionItems: extractActionItems(emailData.content),
      emailId: emailData.id,
      userId: auth.currentUser?.uid,
      timestamp: new Date()
    };

    // Store analysis results
    const analysisDoc = doc(db, 'emailAnalysis', emailData.id);
    await setDoc(analysisDoc, analysis);

    return analysis;
  } catch (error) {
    console.error('Analysis error:', error);
    throw error;
  }
}

// Helper functions for email analysis
function extractTopics(content: string): string[] {
  // Implement topic extraction logic
  return [];
}

function analyzeSentiment(content: string): { score: number; magnitude: number } {
  // Implement sentiment analysis logic
  return { score: 0, magnitude: 0 };
}

function extractEntities(content: string): Array<{ name: string; type: string; salience?: number }> {
  // Implement entity extraction logic
  return [];
}

function extractActionItems(content: string): string[] {
  // Implement action item extraction logic
  return [];
}

// Update user settings
async function updateUserSettings(settings: UserSettings): Promise<void> {
  if (!auth.currentUser) throw new Error('User not authenticated');

  const userDoc = doc(db, 'users', auth.currentUser.uid);
  await setDoc(userDoc, { settings }, { merge: true });
}

// Listen for real-time updates
function setupRealtimeListeners(userId: string): void {
  // Listen for user settings changes
  onSnapshot(doc(db, 'users', userId), (doc) => {
    const data = doc.data();
    if (data?.settings) {
      chrome.storage.local.set({ userSettings: data.settings });
    }
  });

  // Listen for analysis updates
  const analysisQuery = query(
    collection(db, 'emailAnalysis'),
    where('userId', '==', userId)
  );

  onSnapshot(analysisQuery, (snapshot: QuerySnapshot<DocumentData>) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added' || change.type === 'modified') {
        chrome.tabs.query({ url: 'https://mail.google.com/*' }, (tabs) => {
          tabs.forEach(tab => {
            if (tab.id) {
              chrome.tabs.sendMessage(tab.id, {
                type: 'ANALYSIS_UPDATED',
                data: change.doc.data()
              });
            }
          });
        });
      }
    });
  });
} 