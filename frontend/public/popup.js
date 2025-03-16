// Popup script for handling authentication and Gmail access

document.addEventListener('DOMContentLoaded', function() {
  // Get DOM elements
  const loginButton = document.getElementById('login-button');
  const logoutButton = document.getElementById('logout-button');
  const registerLink = document.getElementById('register-link');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const errorMessage = document.getElementById('error-message');
  const loginSection = document.getElementById('login-section');
  const userSection = document.getElementById('user-section');
  const emailSection = document.getElementById('email-section');
  const userEmail = document.getElementById('user-email');
  const userName = document.getElementById('user-name');
  const userAvatar = document.getElementById('user-avatar');
  const emailList = document.getElementById('email-list');
  
  // Track if we're in registration mode
  let isRegistering = false;
  
  // Make sure Firebase is initialized before proceeding
  ensureFirebaseInitialized()
    .then(() => {
      console.log('Firebase is ready to use');
      // Check authentication state when popup opens
      checkAuthState();
    })
    .catch(error => {
      console.error('Firebase initialization error:', error);
      showError('Firebase initialization error: ' + error.message);
    });
  
  // Function to ensure Firebase is initialized
  function ensureFirebaseInitialized() {
    return new Promise((resolve, reject) => {
      if (typeof firebase === 'undefined') {
        reject(new Error('Firebase SDK not loaded'));
        return;
      }
      
      // If Firebase is already initialized, resolve immediately
      if (firebase.apps && firebase.apps.length > 0) {
        resolve();
        return;
      }
      
      // Otherwise, initialize Firebase
      try {
        const firebaseConfig = {
          apiKey: "AIzaSyAbZKdHpAkJpwtXkpMRNAT9q7b2ZrfeHx8",
          authDomain: "mailaid-ce.firebaseapp.com",
          projectId: "mailaid-ce",
          storageBucket: "mailaid-ce.firebasestorage.app",
          messagingSenderId: "125931654308",
          appId: "1:125931654308:web:081a5f8a9d88c9a8552a31",
          measurementId: "G-RFCZ75T3NT"
        };
        
        firebase.initializeApp(firebaseConfig);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }
  
  // Set up login/register button
  if (loginButton) {
    loginButton.addEventListener('click', function() {
      const email = emailInput.value.trim();
      const password = passwordInput.value.trim();
      
      // Validate inputs
      if (!email) {
        showError('Please enter your email');
        return;
      }
      
      if (!password) {
        showError('Please enter your password');
        return;
      }
      
      // Disable button during authentication
      loginButton.disabled = true;
      loginButton.textContent = isRegistering ? 'Registering...' : 'Signing in...';
      
      if (isRegistering) {
        // Register new user
        registerUser(email, password)
          .then(userInfo => {
            updateUI(true, userInfo);
            // Switch back to login mode
            isRegistering = false;
            updateRegisterUI();
          })
          .catch(error => {
            console.error('Registration failed:', error);
            showError(error.message || 'Registration failed');
            loginButton.disabled = false;
            loginButton.textContent = 'Register';
          });
      } else {
        // Login existing user
        loginUser(email, password)
          .then(userInfo => {
            updateUI(true, userInfo);
            fetchEmails();
          })
          .catch(error => {
            console.error('Authentication failed:', error);
            showError(error.message || 'Authentication failed');
            loginButton.disabled = false;
            loginButton.textContent = 'Sign in';
          });
      }
    });
  }
  
  // Set up register link
  if (registerLink) {
    registerLink.addEventListener('click', function() {
      isRegistering = !isRegistering;
      updateRegisterUI();
    });
  }
  
  // Update UI based on registration mode
  function updateRegisterUI() {
    if (isRegistering) {
      loginButton.textContent = 'Register';
      registerLink.textContent = 'Already have an account? Sign in';
    } else {
      loginButton.textContent = 'Sign in';
      registerLink.textContent = "Don't have an account? Register";
    }
    loginButton.disabled = false;
  }
  
  // Set up logout button
  if (logoutButton) {
    logoutButton.addEventListener('click', function() {
      signOut()
        .then(function() {
          updateUI(false);
        })
        .catch(function(error) {
          console.error('Sign out failed:', error);
        });
    });
  }
  
  // Function to register a new user
  function registerUser(email, password) {
    return new Promise((resolve, reject) => {
      try {
        if (typeof firebase === 'undefined') {
          reject(new Error('Firebase is not defined'));
          return;
        }
        
        firebase.auth().createUserWithEmailAndPassword(email, password)
          .then(userCredential => {
            const user = userCredential.user;
            
            // Create user info object
            const userInfo = {
              email: user.email,
              name: user.email.split('@')[0], // Use part of email as name
              uid: user.uid
            };
            
            // Store in Chrome storage
            chrome.storage.local.set({
              userInfo: userInfo,
              isAuthenticated: true
            });
            
            resolve(userInfo);
          })
          .catch(error => {
            console.error('Firebase registration error:', error);
            reject(error);
          });
      } catch (error) {
        console.error('Registration error:', error);
        reject(error);
      }
    });
  }
  
  // Function to login an existing user
  function loginUser(email, password) {
    return new Promise((resolve, reject) => {
      try {
        if (typeof firebase === 'undefined') {
          reject(new Error('Firebase is not defined'));
          return;
        }
        
        firebase.auth().signInWithEmailAndPassword(email, password)
          .then(userCredential => {
            const user = userCredential.user;
            
            // Create user info object
            const userInfo = {
              email: user.email,
              name: user.displayName || user.email.split('@')[0], // Use display name or part of email
              uid: user.uid
            };
            
            // Store in Chrome storage
            chrome.storage.local.set({
              userInfo: userInfo,
              isAuthenticated: true
            });
            
            resolve(userInfo);
          })
          .catch(error => {
            console.error('Firebase auth error:', error);
            reject(error);
          });
      } catch (error) {
        console.error('Authentication error:', error);
        reject(error);
      }
    });
  }
  
  // Function to check authentication state
  function checkAuthState() {
    try {
      if (typeof firebase === 'undefined') {
        console.error('Firebase is not defined');
        updateUI(false);
        showError('Firebase SDK not loaded');
        return;
      }
      
      const currentUser = firebase.auth().currentUser;
      
      if (currentUser) {
        // User is signed in
        const userInfo = {
          email: currentUser.email,
          name: currentUser.displayName || currentUser.email.split('@')[0],
          uid: currentUser.uid
        };
        
        // Store in Chrome storage
        chrome.storage.local.set({
          userInfo: userInfo,
          isAuthenticated: true
        });
        
        updateUI(true, userInfo);
        fetchEmails();
      } else {
        // Check storage as a fallback
        chrome.storage.local.get(['userInfo', 'isAuthenticated'], (data) => {
          if (data.isAuthenticated && data.userInfo) {
            updateUI(true, data.userInfo);
            fetchEmails();
          } else {
            updateUI(false);
          }
        });
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      updateUI(false);
      showError('Error checking authentication: ' + error.message);
    }
  }
  
  // Function to sign out
  function signOut() {
    return new Promise((resolve, reject) => {
      try {
        if (typeof firebase === 'undefined') {
          reject(new Error('Firebase is not defined'));
          return;
        }
        
        firebase.auth().signOut()
          .then(() => {
            // Clear user data from storage
            chrome.storage.local.remove(['userInfo', 'isAuthenticated']);
            resolve();
          })
          .catch((error) => {
            console.error('Firebase sign out error:', error);
            reject(error);
          });
      } catch (error) {
        console.error('Sign out error:', error);
        reject(error);
      }
    });
  }
  
  // Function to fetch emails
  function fetchEmails() {
    if (!emailList) return;
    
    // Show loading state
    emailList.innerHTML = '<div class="loading">Loading emails...</div>';
    
    // Get user info from storage
    chrome.storage.local.get(['userInfo'], (data) => {
      if (!data.userInfo) {
        emailList.innerHTML = '<div class="error">Not authenticated</div>';
        return;
      }
      
      // For now, just show a message since we don't have Gmail API access
      emailList.innerHTML = '<div class="no-emails">Email access requires Gmail API setup.<br>Please contact support for assistance.</div>';
      
      // In a real implementation, you would use the Gmail API here
      // This would require setting up OAuth2 for the Gmail API separately
    });
  }
  
  // Function to update UI based on authentication state
  function updateUI(isAuthenticated, userInfo) {
    // Clear any error messages
    if (errorMessage) {
      errorMessage.textContent = '';
      errorMessage.style.display = 'none';
    }
    
    if (isAuthenticated && userInfo) {
      // User is authenticated
      if (loginSection) loginSection.style.display = 'none';
      if (userSection) userSection.style.display = 'block';
      if (emailSection) emailSection.style.display = 'block';
      
      // Update user info
      if (userEmail) userEmail.textContent = userInfo.email || '';
      if (userName) userName.textContent = userInfo.name || userInfo.email || '';
      if (userAvatar) {
        // Create initials for avatar
        const initials = (userInfo.name || userInfo.email || '?').charAt(0).toUpperCase();
        userAvatar.textContent = initials;
      }
    } else {
      // User is not authenticated
      if (loginSection) loginSection.style.display = 'block';
      if (userSection) userSection.style.display = 'none';
      if (emailSection) emailSection.style.display = 'none';
      
      // Reset form
      if (emailInput) emailInput.value = '';
      if (passwordInput) passwordInput.value = '';
      if (loginButton) {
        loginButton.disabled = false;
        loginButton.textContent = isRegistering ? 'Register' : 'Sign in';
      }
    }
  }
  
  // Function to show error message
  function showError(message) {
    if (errorMessage) {
      errorMessage.textContent = message;
      errorMessage.style.display = 'block';
    }
  }
}); 