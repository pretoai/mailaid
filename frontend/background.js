// Background script for the Chrome extension

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithCredential, 
  GoogleAuthProvider,
  onAuthStateChanged 
} from 'firebase/auth';
import { firebaseConfig } from './src/config/firebase';

// Initialize Firebase in background script
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Listen for auth state changes
onAuthStateChanged(auth, (user) => {
  if (user) {
    // User is signed in
    chrome.storage.local.set({
      userInfo: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      }
    });
  } else {
    // User is signed out
    chrome.storage.local.remove(['userInfo']);
  }
});

// Handle messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'authenticate') {
    chrome.identity.getAuthToken({ interactive: true }, async (token) => {
      if (chrome.runtime.lastError || !token) {
        sendResponse({ 
          success: false, 
          error: chrome.runtime.lastError?.message || 'Failed to get auth token' 
        });
        return;
      }

      try {
        // Create credential from Google token
        const credential = GoogleAuthProvider.credential(null, token);
        
        // Sign in to Firebase with credential
        const result = await signInWithCredential(auth, credential);
        
        sendResponse({ 
          success: true, 
          userInfo: {
            uid: result.user.uid,
            email: result.user.email,
            displayName: result.user.displayName,
            photoURL: result.user.photoURL
          }
        });
      } catch (error) {
        console.error('Firebase auth error:', error);
        sendResponse({ 
          success: false, 
          error: error.message 
        });
      }
    });

    // Return true to indicate we will send response asynchronously
    return true;
  }

  if (request.action === 'signOut') {
    auth.signOut()
      .then(() => {
        // Revoke Chrome identity token
        chrome.identity.removeCachedAuthToken({ token: request.token }, () => {
          sendResponse({ success: true });
        });
      })
      .catch((error) => {
        console.error('Sign out error:', error);
        sendResponse({ 
          success: false, 
          error: error.message 
        });
      });

    // Return true to indicate we will send response asynchronously
    return true;
  }
});

// Handle installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.local.set({
      settings: {
        enableNotifications: true,
        autoSync: true,
        theme: 'light'
      }
    });
  }
});