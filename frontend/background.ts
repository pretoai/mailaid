import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithCredential, 
  GoogleAuthProvider 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  onSnapshot 
} from 'firebase/firestore';

// Initialize Firebase
const app = initializeApp(process.env.FIREBASE_CONFIG);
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
async function authenticateUser() {
  try {
    // Get Gmail OAuth token
    const token = await new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ interactive: true }, (token) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(token);
        }
      });
    });

    // Sign in to Firebase with Google credential
    const credential = GoogleAuthProvider.credential(null, token as string);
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
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'AUTHENTICATE':
      authenticateUser()
        .then(user => sendResponse({ success: true, user }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true; // Keep channel open for async response

    case 'ANALYZE_EMAIL':
      analyzeEmail(message.data)
        .then(analysis => sendResponse({ success: true, analysis }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true;

    case 'UPDATE_SETTINGS':
      updateUserSettings(message.data)
        .then(() => sendResponse({ success: true }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true;
  }
});

// Email analysis function
async function analyzeEmail(emailData: any) {
  try {
    // Process email content
    const analysis = {
      topics: extractTopics(emailData.content),
      sentiment: analyzeSentiment(emailData.content),
      entities: extractEntities(emailData.content),
      actionItems: extractActionItems(emailData.content)
    };

    // Store analysis results
    const analysisDoc = doc(db, 'emailAnalysis', emailData.id);
    await setDoc(analysisDoc, {
      ...analysis,
      emailId: emailData.id,
      userId: auth.currentUser?.uid,
      timestamp: new Date()
    });

    return analysis;
  } catch (error) {
    console.error('Analysis error:', error);
    throw error;
  }
}

// Helper functions for email analysis
function extractTopics(content: string) {
  // Implement topic extraction logic
  return [];
}

function analyzeSentiment(content: string) {
  // Implement sentiment analysis logic
  return { score: 0, magnitude: 0 };
}

function extractEntities(content: string) {
  // Implement entity extraction logic
  return [];
}

function extractActionItems(content: string) {
  // Implement action item extraction logic
  return [];
}

// Update user settings
async function updateUserSettings(settings: any) {
  if (!auth.currentUser) throw new Error('User not authenticated');

  const userDoc = doc(db, 'users', auth.currentUser.uid);
  await setDoc(userDoc, { settings }, { merge: true });
}

// Listen for real-time updates
function setupRealtimeListeners(userId: string) {
  // Listen for user settings changes
  onSnapshot(doc(db, 'users', userId), (doc) => {
    const data = doc.data();
    if (data?.settings) {
      chrome.storage.local.set({ userSettings: data.settings });
    }
  });

  // Listen for analysis updates
  onSnapshot(
    collection(db, 'emailAnalysis'),
    { where: ['userId', '==', userId] },
    (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' || change.type === 'modified') {
          // Notify content script of new analysis
          chrome.tabs.query({ url: 'https://mail.google.com/*' }, (tabs) => {
            tabs.forEach(tab => {
              chrome.tabs.sendMessage(tab.id!, {
                type: 'ANALYSIS_UPDATED',
                data: change.doc.data()
              });
            });
          });
        }
      });
    }
  );
} 