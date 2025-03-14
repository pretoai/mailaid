import * as functions from 'firebase-functions';
import { handleError } from '../utils/errorHandling';
import { getRuntimeOptions } from '../config';
import { QueryOptimizer } from '../utils/queryOptimizer';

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
  searchEmails: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data: SearchQuery, context) => {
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
        const offset = (page - 1) * limit;

        // Build query conditions
        const conditions: Array<{
          field: string;
          operator: FirebaseFirestore.WhereFilterOp;
          value: any;
        }> = [
          { field: 'userId', operator: '==', value: context.auth.uid }
        ];

        if (data.filters?.startDate) {
          conditions.push({
            field: 'metadata.date',
            operator: '>=',
            value: data.filters.startDate
          });
        }

        if (data.filters?.endDate) {
          conditions.push({
            field: 'metadata.date',
            operator: '<=',
            value: data.filters.endDate
          });
        }

        if (data.filters?.sentiment) {
          conditions.push({
            field: 'analysis.sentiment',
            operator: '==',
            value: data.filters.sentiment
          });
        }

        // Execute optimized search query
        const results = await queryOptimizer.optimizeQuery<SearchResult>(
          'emailAnalysis',
          {
            where: conditions,
            orderBy: { field: 'metadata.date', direction: 'desc' },
            limit: limit,
            cacheTTL: 300 // Cache for 5 minutes
          }
        );

        // Filter by search term and labels if provided
        let filteredResults = results;
        if (data.term) {
          const searchTerm = data.term.toLowerCase();
          filteredResults = results.filter(result =>
            result.content.toLowerCase().includes(searchTerm) ||
            result.metadata.subject.toLowerCase().includes(searchTerm) ||
            result.metadata.from.toLowerCase().includes(searchTerm)
          );
        }

        if (data.filters?.labels?.length) {
          filteredResults = filteredResults.filter(result =>
            data.filters!.labels!.every(label =>
              result.metadata.labels?.includes(label)
            )
          );
        }

        // Calculate relevance scores
        const scoredResults = filteredResults.map(result => ({
          ...result,
          score: calculateRelevanceScore(result, data.term)
        }));

        // Sort by score and apply pagination
        const sortedResults = scoredResults
          .sort((a, b) => b.score - a.score)
          .slice(offset, offset + limit);

        return {
          results: sortedResults,
          total: filteredResults.length,
          page,
          totalPages: Math.ceil(filteredResults.length / limit)
        };
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Get search suggestions
  getSuggestions: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data: { term: string }, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const queryOptimizer = new QueryOptimizer();
        const term = data.term.toLowerCase();

        // Get recent email analysis
        const results = await queryOptimizer.optimizeQuery<SearchResult>(
          'emailAnalysis',
          {
            where: [
              { field: 'userId', operator: '==', value: context.auth.uid }
            ],
            orderBy: { field: 'metadata.date', direction: 'desc' },
            limit: 50,
            cacheTTL: 300
          }
        );

        // Extract unique entities and topics
        const suggestions = new Set<string>();
        results.forEach(result => {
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
    })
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