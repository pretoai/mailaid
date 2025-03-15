/**
 * API service for handling Gmail API requests
 * This is a mock implementation - in a real extension, you would use the Gmail API
 */

import { 
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../config/firebase';
import AuthService from './auth';

class ApiService {
  /**
   * Get a list of recent emails
   * @returns {Promise<Array>} List of email objects
   */
  static async getRecentEmails() {
    try {
      const getRecentEmails = httpsCallable(functions, 'getRecentEmails');
      const result = await getRecentEmails();
      return result.data;
    } catch (error) {
      console.error('Error fetching recent emails:', error);
      throw error;
    }
  }

  /**
   * Search emails
   * @param {string} query - Search query
   * @returns {Promise<Array>} List of search result objects
   */
  static async searchEmails(query) {
    try {
      const searchEmails = httpsCallable(functions, 'searchEmails');
      const result = await searchEmails({ query });
      return result.data;
    } catch (error) {
      console.error('Error searching emails:', error);
      throw error;
    }
  }

  /**
   * Get smart suggestions
   * @returns {Promise<Array>} List of suggestion objects
   */
  static async getSmartSuggestions() {
    try {
      const user = await AuthService.getCurrentUser();
      if (!user) throw new Error('User not authenticated');

      const suggestionsRef = collection(db, 'users', user.uid, 'suggestions');
      const q = query(
        suggestionsRef,
        orderBy('timestamp', 'desc'),
        limit(10)
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching smart suggestions:', error);
      throw error;
    }
  }

  /**
   * Get knowledge snapshots
   * @returns {Promise<Array>} List of knowledge snapshot objects
   */
  static async getKnowledgeSnapshots() {
    try {
      const user = await AuthService.getCurrentUser();
      if (!user) throw new Error('User not authenticated');

      const snapshotsRef = collection(db, 'users', user.uid, 'knowledgeSnapshots');
      const q = query(
        snapshotsRef,
        orderBy('timestamp', 'desc'),
        limit(10)
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching knowledge snapshots:', error);
      throw error;
    }
  }

  /**
   * Save a search query
   * @param {string} query - Search query to save
   * @returns {Promise<void>}
   */
  static async saveSearchQuery(query) {
    try {
      const user = await AuthService.getCurrentUser();
      if (!user) throw new Error('User not authenticated');

      const searchHistoryRef = collection(db, 'users', user.uid, 'searchHistory');
      await addDoc(searchHistoryRef, {
        query,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error('Error saving search query:', error);
      throw error;
    }
  }

  /**
   * Get relationship data
   * @param {string} email - Email address to get relationships for
   * @returns {Promise<Object>} Relationship data
   */
  static async getRelationshipData(email) {
    try {
      const getRelationships = httpsCallable(functions, 'getRelationshipData');
      const result = await getRelationships({ email });
      return result.data;
    } catch (error) {
      console.error('Error fetching relationship data:', error);
      throw error;
    }
  }
}

export default ApiService;