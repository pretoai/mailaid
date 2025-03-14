import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { handleError } from '../utils/errorHandling';
import { getRuntimeOptions } from '../config';
import { QueryOptimizer } from '../utils/queryOptimizer';

interface KnowledgeEntry {
  id: string;
  userId: string;
  type: 'contact' | 'topic' | 'project' | 'custom';
  name: string;
  description?: string;
  metadata: {
    lastInteraction: string;
    interactionCount: number;
    relatedEmails: string[];
    tags: string[];
  };
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}

interface KnowledgeQuery {
  type?: KnowledgeEntry['type'];
  searchTerm?: string;
  tags?: string[];
  page?: number;
  limit?: number;
}

export const knowledgeFunctions = {
  // Add or update knowledge entry
  upsertEntry: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data: Partial<KnowledgeEntry>, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const entryId = data.id || admin.firestore().collection('knowledge').doc().id;
        const now = admin.firestore.Timestamp.now();

        const entry: KnowledgeEntry = {
          id: entryId,
          userId: context.auth.uid,
          type: data.type || 'custom',
          name: data.name || '',
          description: data.description,
          metadata: {
            lastInteraction: new Date().toISOString(),
            interactionCount: data.metadata?.interactionCount || 0,
            relatedEmails: data.metadata?.relatedEmails || [],
            tags: data.metadata?.tags || []
          },
          createdAt: data.createdAt || now,
          updatedAt: now
        };

        await admin
          .firestore()
          .collection('knowledge')
          .doc(entryId)
          .set(entry, { merge: true });

        return { id: entryId };
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Query knowledge base
  query: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data: KnowledgeQuery, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const queryOptimizer = new QueryOptimizer();
        const page = data.page || 1;
        const limit = data.limit || 10;

        // Build query conditions
        const conditions: Array<{
          field: string;
          operator: FirebaseFirestore.WhereFilterOp;
          value: any;
        }> = [
          { field: 'userId', operator: '==', value: context.auth.uid }
        ];

        if (data.type) {
          conditions.push({
            field: 'type',
            operator: '==',
            value: data.type
          });
        }

        // Execute query
        const results = await queryOptimizer.optimizeQuery<KnowledgeEntry>(
          'knowledge',
          {
            where: conditions,
            orderBy: { field: 'metadata.lastInteraction', direction: 'desc' },
            limit: limit,
            cacheTTL: 300
          }
        );

        // Apply additional filters
        let filteredResults = results;
        
        if (data.searchTerm) {
          const term = data.searchTerm.toLowerCase();
          filteredResults = results.filter(entry =>
            entry.name.toLowerCase().includes(term) ||
            entry.description?.toLowerCase().includes(term) ||
            entry.metadata.tags.some(tag => tag.toLowerCase().includes(term))
          );
        }

        if (data.tags?.length) {
          filteredResults = filteredResults.filter(entry =>
            data.tags!.every(tag => entry.metadata.tags.includes(tag))
          );
        }

        // Apply pagination
        const offset = (page - 1) * limit;
        const paginatedResults = filteredResults.slice(offset, offset + limit);

        return {
          entries: paginatedResults,
          total: filteredResults.length,
          page,
          totalPages: Math.ceil(filteredResults.length / limit)
        };
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Delete knowledge entry
  deleteEntry: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data: { id: string }, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const entryRef = admin
          .firestore()
          .collection('knowledge')
          .doc(data.id);

        const entry = await entryRef.get();
        if (!entry.exists) {
          throw new functions.https.HttpsError(
            'not-found',
            'Knowledge entry not found'
          );
        }

        if (entry.data()?.userId !== context.auth.uid) {
          throw new functions.https.HttpsError(
            'permission-denied',
            'Not authorized to delete this entry'
          );
        }

        await entryRef.delete();
        return { success: true };
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Get entry by ID
  getEntry: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data: { id: string }, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const entryRef = admin
          .firestore()
          .collection('knowledge')
          .doc(data.id);

        const entry = await entryRef.get();
        if (!entry.exists) {
          throw new functions.https.HttpsError(
            'not-found',
            'Knowledge entry not found'
          );
        }

        const entryData = entry.data() as KnowledgeEntry;
        if (entryData.userId !== context.auth.uid) {
          throw new functions.https.HttpsError(
            'permission-denied',
            'Not authorized to access this entry'
          );
        }

        return entryData;
      } catch (error) {
        throw handleError(error as Error);
      }
    })
}; 