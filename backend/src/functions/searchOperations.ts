import { onCall } from 'firebase-functions/v2/https';
import { HttpsError } from 'firebase-functions/v2/https';
import { handleError } from '../utils/errorHandling';
import { getRuntimeOptions } from '../config';
import admin from '../config/firebase';

interface SearchQuery {
  term: string;
  filters?: {
    startDate?: string;
    endDate?: string;
    labels?: string[];
    sentiment?: 'positive' | 'negative' | 'neutral';
  };
  page?: number;
  limit?: number;
}

interface SearchResult {
  id: string;
  emailId: string;
  content: string;
  metadata: {
    subject: string;
    from: string;
    to: string[];
    date: string;
    labels?: string[];
  };
  analysis: {
    sentiment: string;
    topics: string[];
    entities: Array<{ name: string; type: string }>;
  };
  score: number;
}

export const searchFunctions = {
  // Search email analysis
  searchEmails: onCall(
    getRuntimeOptions('default'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const data = request.data as SearchQuery;
        const userId = request.auth.uid;
        const page = data.page || 1;
        const limit = data.limit || 10;
        const offset = (page - 1) * limit;

        // Build query conditions
        let baseQuery = admin
          .firestore()
          .collection('emailAnalysis')
          .where('userId', '==', userId);

        if (data.filters?.startDate) {
          baseQuery = baseQuery.where('metadata.date', '>=', data.filters.startDate);
        }

        if (data.filters?.endDate) {
          baseQuery = baseQuery.where('metadata.date', '<=', data.filters.endDate);
        }

        if (data.filters?.sentiment) {
          baseQuery = baseQuery.where('analysis.sentiment', '==', data.filters.sentiment);
        }

        // Execute query
        const snapshot = await baseQuery
          .orderBy('metadata.date', 'desc')
          .get();

        let results = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        })) as SearchResult[];

        // Filter by search term and labels if provided
        if (data.term) {
          const searchTerms = data.term.toLowerCase().split(/\s+/);
          results = results.filter(result =>
            searchTerms.every(term =>
              result.content.toLowerCase().includes(term) ||
              result.metadata.subject.toLowerCase().includes(term) ||
              result.metadata.from.toLowerCase().includes(term)
            )
          );
        }

        if (data.filters?.labels?.length) {
          results = results.filter(result =>
            data.filters!.labels!.every(label =>
              result.metadata.labels?.includes(label)
            )
          );
        }

        // Calculate relevance scores
        results = results.map(result => ({
          ...result,
          score: calculateRelevanceScore(result, data.term)
        }));

        // Sort by score and apply pagination
        results.sort((a, b) => b.score - a.score);
        const paginatedResults = results.slice(offset, offset + limit);

        return {
          results: paginatedResults,
          total: results.length,
          page,
          totalPages: Math.ceil(results.length / limit)
        };
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  ),

  // Get search suggestions
  getSuggestions: onCall(
    getRuntimeOptions('default'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const data = request.data as { term: string };
        const userId = request.auth.uid;
        const term = data.term.toLowerCase();

        // Get recent email analysis
        const snapshot = await admin
          .firestore()
          .collection('emailAnalysis')
          .where('userId', '==', userId)
          .orderBy('metadata.date', 'desc')
          .limit(50)
          .get();

        // Extract unique entities and topics
        const suggestions = new Set<string>();
        snapshot.docs.forEach(doc => {
          const result = doc.data() as SearchResult;
          result.analysis.entities.forEach(entity => {
            if (entity.name.toLowerCase().includes(term)) {
              suggestions.add(entity.name);
            }
          });
          result.analysis.topics.forEach(topic => {
            if (topic.toLowerCase().includes(term)) {
              suggestions.add(topic);
            }
          });
        });

        return Array.from(suggestions).slice(0, 5);
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  )
};

// Helper function to calculate relevance score
function calculateRelevanceScore(result: SearchResult, searchTerm?: string): number {
  let score = 0;

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    
    // Content match
    if (result.content.toLowerCase().includes(term)) {
      score += 1;
    }

    // Subject match (higher weight)
    if (result.metadata.subject.toLowerCase().includes(term)) {
      score += 2;
    }

    // Sender match
    if (result.metadata.from.toLowerCase().includes(term)) {
      score += 1;
    }

    // Entity match
    if (result.analysis.entities.some(entity => 
      entity.name.toLowerCase().includes(term)
    )) {
      score += 1.5;
    }

    // Topic match
    if (result.analysis.topics.some(topic => 
      topic.toLowerCase().includes(term)
    )) {
      score += 1.5;
    }
  }

  // Recency boost (up to 1 point)
  const date = new Date(result.metadata.date);
  const now = new Date();
  const daysDiff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
  const recencyScore = Math.max(0, 1 - (daysDiff / 30)); // Decay over 30 days
  score += recencyScore;

  return score;
} 