// Background script for MailAid extension
// This script runs as a service worker in Manifest V3

// Log that the service worker has started
console.log('MailAid background service worker started');

// We don't initialize Firebase in the background script anymore
// since we're loading it directly in the popup

// Listen for installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('MailAid extension installed');
  
  // Set up alarm for periodic checks (every 15 minutes)
  // Only create the alarm when the extension is installed
  if (chrome.alarms) {
    chrome.alarms.create('checkEmails', { periodInMinutes: 15 });
    console.log('Created alarm for checking emails');
  } else {
    console.error('chrome.alarms API is not available');
  }
});

// Listen for alarms - only if the API is available
if (chrome.alarms) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'checkEmails') {
      checkForNewEmails();
    }
  });
}

// Function to check for new emails
function checkForNewEmails() {
  console.log('Checking for new emails...');
  
  // Get user info from storage
  chrome.storage.local.get(['userInfo', 'isAuthenticated'], (data) => {
    if (!data.isAuthenticated || !data.userInfo || !data.userInfo.token) {
      console.log('User not authenticated, skipping email check');
      return;
    }
    
    // Here you would implement the logic to check for new emails
    // and potentially show notifications
    // This is just a placeholder
    console.log('User is authenticated, would check for emails here');
  });
}

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);
  
  // Handle different message actions
  switch (message.action) {
    case 'checkAuthState':
      // This is now handled directly in the popup
      sendResponse({ success: true, message: 'Auth state should be checked in popup' });
      break;
      
    case 'refreshToken':
      // We can't refresh the token in the background script anymore
      // since Firebase is only initialized in the popup
      sendResponse({ 
        success: false, 
        error: 'Token refresh must be done in the popup' 
      });
      break;
      
    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
}); 