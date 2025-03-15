// Background script for the Chrome extension
// Use importScripts to load Firebase from local files
try {
  importScripts(
    'firebase/firebase-app-compat.js',
    'firebase/firebase-auth-compat.js'
  );

  // Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyAbZKdHpAkJpwtXkpMRNAT9q7b2ZrfeHx8",
    authDomain: "mailaid-ce.firebaseapp.com",
    projectId: "mailaid-ce",
    storageBucket: "mailaid-ce.firebasestorage.app",
    messagingSenderId: "125931654308",
    appId: "1:125931654308:web:081a5f8a9d88c9a8552a31",
    measurementId: "G-RFCZ75T3NT"
  };

  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  console.log('Firebase initialized successfully');

  // Set up auth state listener
  firebase.auth().onAuthStateChanged((user) => {
    if (user) {
      // User is signed in
      chrome.storage.local.set({
        userInfo: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL
        },
        isAuthenticated: true
      });
      console.log('User signed in:', user.email);
    } else {
      // User is signed out
      chrome.storage.local.remove(['userInfo', 'isAuthenticated']);
      console.log('User signed out');
    }
  });

  // Handle messages from content script or popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'authenticate') {
      // Create a Google Auth Provider
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/userinfo.email');
      provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
      
      // Use redirect instead of popup for more reliable auth in extensions
      firebase.auth().signInWithRedirect(provider)
        .then(() => {
          // This won't be called immediately as it redirects
          console.log('Redirect initiated');
        })
        .catch((error) => {
          console.error('Firebase auth redirect error:', error);
          sendResponse({ 
            success: false, 
            error: error.message 
          });
        });
      
      // Get redirect result when returning from auth
      firebase.auth().getRedirectResult()
        .then((result) => {
          if (result.user) {
            const user = result.user;
            console.log('Firebase auth successful:', user.email);
            sendResponse({ 
              success: true, 
              userInfo: {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL
              }
            });
          }
        })
        .catch((error) => {
          console.error('Firebase redirect result error:', error);
          sendResponse({ 
            success: false, 
            error: error.message 
          });
        });

      // Return true to indicate we will send response asynchronously
      return true;
    }

    if (request.action === 'checkAuthState') {
      // Check if user is already signed in
      const user = firebase.auth().currentUser;
      if (user) {
        sendResponse({ 
          success: true, 
          isAuthenticated: true,
          userInfo: {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL
          }
        });
      } else {
        sendResponse({ 
          success: true, 
          isAuthenticated: false 
        });
      }
      return true;
    }

    if (request.action === 'signOut') {
      firebase.auth().signOut()
        .then(() => {
          console.log('Sign out successful');
          sendResponse({ success: true });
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

  // Check for redirect result when service worker starts
  firebase.auth().getRedirectResult()
    .then((result) => {
      if (result.user) {
        console.log('Redirect result received on startup:', result.user.email);
      }
    })
    .catch((error) => {
      console.error('Redirect result error on startup:', error);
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
      console.log('Extension installed');
    }
  });

} catch (error) {
  console.error('Error initializing background script:', error);
} 