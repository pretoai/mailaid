// Popup script for handling authentication

document.addEventListener('DOMContentLoaded', function() {
  // Check authentication state when popup opens
  chrome.runtime.sendMessage({ action: 'checkAuthState' }, function(response) {
    if (response && response.success) {
      updateUI(response.isAuthenticated, response.userInfo);
    } else {
      console.error('Failed to check auth state');
      updateUI(false);
    }
  });

  // Set up login button
  const loginButton = document.getElementById('login-button');
  if (loginButton) {
    loginButton.addEventListener('click', function() {
      chrome.runtime.sendMessage({ action: 'authenticate' }, function(response) {
        if (response && response.success) {
          updateUI(true, response.userInfo);
        } else {
          console.error('Authentication failed:', response ? response.error : 'Unknown error');
          updateUI(false);
        }
      });
    });
  }

  // Set up logout button
  const logoutButton = document.getElementById('logout-button');
  if (logoutButton) {
    logoutButton.addEventListener('click', function() {
      chrome.runtime.sendMessage({ action: 'signOut' }, function(response) {
        if (response && response.success) {
          updateUI(false);
        } else {
          console.error('Sign out failed:', response ? response.error : 'Unknown error');
        }
      });
    });
  }

  // Function to update UI based on authentication state
  function updateUI(isAuthenticated, userInfo) {
    const loginSection = document.getElementById('login-section');
    const userSection = document.getElementById('user-section');
    const userEmail = document.getElementById('user-email');
    const userName = document.getElementById('user-name');
    const userAvatar = document.getElementById('user-avatar');

    if (isAuthenticated && userInfo) {
      // User is authenticated
      if (loginSection) loginSection.style.display = 'none';
      if (userSection) userSection.style.display = 'block';
      
      // Update user info
      if (userEmail) userEmail.textContent = userInfo.email || '';
      if (userName) userName.textContent = userInfo.displayName || '';
      if (userAvatar && userInfo.photoURL) userAvatar.src = userInfo.photoURL;
    } else {
      // User is not authenticated
      if (loginSection) loginSection.style.display = 'block';
      if (userSection) userSection.style.display = 'none';
    }
  }
}); 