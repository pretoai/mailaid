import { onCall } from 'firebase-functions/v2/https';
import { HttpsError } from 'firebase-functions/v2/https';
import { handleError } from '../utils/errorHandling';
import { getRuntimeOptions } from '../config';
import admin from '../config/firebase';

interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
  userId: string;
}

interface KnowledgeQuery {
  searchTerm?: string;
  category?: string;
  tags?: string[];
  limit?: number;
  offset?: number;
}

export const knowledgeBaseFunctions = {
  // Create or update knowledge entry
  upsertEntry: onCall(
    getRuntimeOptions('default'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const data = request.data as Partial<KnowledgeEntry>;
        const userId = request.auth.uid;

        if (!data.title || !data.content || !data.category) {
          throw new HttpsError(
            'invalid-argument',
            'Missing required fields'
          );
        }

        const entry: KnowledgeEntry = {
          id: data.id || admin.firestore().collection('knowledgeBase').doc().id,
          title: data.title,
          content: data.content,
          category: data.category,
          tags: data.tags || [],
          createdAt: data.createdAt || admin.firestore.Timestamp.now(),
          updatedAt: admin.firestore.Timestamp.now(),
          userId
        };

        await admin
          .firestore()
          .collection('knowledgeBase')
          .doc(entry.id)
          .set(entry);

        return entry;
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  ),

  // Search knowledge base
  search: onCall(
    getRuntimeOptions('default'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const query = request.data as KnowledgeQuery;
        const userId = request.auth.uid;

        let baseQuery = admin
          .firestore()
          .collection('knowledgeBase')
          .where('userId', '==', userId);

        if (query.category) {
          baseQuery = baseQuery.where('category', '==', query.category);
        }

        if (query.tags?.length) {
          baseQuery = baseQuery.where('tags', 'array-contains-any', query.tags);
        }

        const snapshot = await baseQuery
          .orderBy('updatedAt', 'desc')
          .limit(query.limit || 10)
          .offset(query.offset || 0)
          .get();

        const entries = snapshot.docs.map(doc => doc.data() as KnowledgeEntry);

        if (query.searchTerm) {
          const searchTerms = query.searchTerm.toLowerCase().split(/\s+/);
          return entries.filter(entry =>
            searchTerms.every(term =>
              entry.title.toLowerCase().includes(term) ||
              entry.content.toLowerCase().includes(term)
            )
          );
        }

        return entries;
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  ),

  // Delete knowledge entry
  deleteEntry: onCall(
    getRuntimeOptions('default'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const data = request.data as { id: string };
        const userId = request.auth.uid;

        if (!data.id) {
          throw new HttpsError(
            'invalid-argument',
            'Entry ID is required'
          );
        }

        const docRef = admin
          .firestore()
          .collection('knowledgeBase')
          .doc(data.id);

        const doc = await docRef.get();
        if (!doc.exists) {
          throw new HttpsError(
            'not-found',
            'Entry not found'
          );
        }

        const entry = doc.data() as KnowledgeEntry;
        if (entry.userId !== userId) {
          throw new HttpsError(
            'permission-denied',
            'You can only delete your own entries'
          );
        }

        await docRef.delete();
        return { success: true };
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  ),

  // Get knowledge entry by ID
  getEntry: onCall(
    getRuntimeOptions('default'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const data = request.data as { id: string };
        const userId = request.auth.uid;

        if (!data.id) {
          throw new HttpsError(
            'invalid-argument',
            'Entry ID is required'
          );
        }

        const doc = await admin
          .firestore()
          .collection('knowledgeBase')
          .doc(data.id)
          .get();

        if (!doc.exists) {
          throw new HttpsError(
            'not-found',
            'Entry not found'
          );
        }

        const entry = doc.data() as KnowledgeEntry;
        if (entry.userId !== userId) {
          throw new HttpsError(
            'permission-denied',
            'You can only access your own entries'
          );
        }

        return entry;
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  )
}; 