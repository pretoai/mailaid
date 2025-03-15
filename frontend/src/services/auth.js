/**
 * Authentication service for handling Google Sign-In
 */

import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from '../config/firebase';

class AuthService {
  static provider = new GoogleAuthProvider();

  /**
   * Get authentication status
   * @returns {Promise<boolean>} Authentication status
   */
  static async isAuthenticated() {
    return new Promise((resolve) => {
      onAuthStateChanged(auth, (user) => {
        resolve(!!user);
      });
    });
  }

  /**
   * Get current user information
   * @returns {Promise<Object|null>} User object or null if not authenticated
   */
  static async getCurrentUser() {
    return new Promise((resolve) => {
      onAuthStateChanged(auth, (user) => {
        if (user) {
          const userInfo = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL
          };
          resolve(userInfo);
        } else {
          resolve(null);
        }
      });
    });
  }

  /**
   * Get authentication token
   * @returns {Promise<string|null>} Auth token or null if not authenticated
   */
  static async getAuthToken() {
    const user = auth.currentUser;
    if (!user) return null;
    
    try {
      const token = await user.getIdToken();
      return token;
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  /**
   * Trigger Google Sign-In
   * @returns {Promise<Object>} User object
   */
  static async signIn() {
    try {
      const result = await signInWithPopup(auth, this.provider);
      const user = result.user;
      
      // Store user info in chrome.storage for persistence
      await chrome.storage.local.set({
        userInfo: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL
        }
      });
      
      return user;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  }

  /**
   * Sign out current user
   * @returns {Promise<void>}
   */
  static async signOut() {
    try {
      await firebaseSignOut(auth);
      // Clear stored user data
      await chrome.storage.local.remove(['userInfo']);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  /**
   * Set up auth state listener
   * @param {Function} callback Function to call on auth state change
   * @returns {Function} Unsubscribe function
   */
  static onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, callback);
  }
}

export default AuthService;