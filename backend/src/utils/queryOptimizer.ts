import * as admin from 'firebase-admin';
import { CacheService } from './cache';

interface QueryOptions {
  limit?: number;
  orderBy?: { field: string; direction: 'asc' | 'desc' };
  where?: Array<{ field: string; operator: FirebaseFirestore.WhereFilterOp; value: any }>;
  cacheTTL?: number;
}

export class QueryOptimizer {
  private cache: CacheService;
  private db: FirebaseFirestore.Firestore;

  constructor() {
    this.cache = new CacheService();
    this.db = admin.firestore();
  }

  /**
   * Optimize and execute a Firestore query with caching
   */
  async optimizeQuery<T>(
    collection: string,
    options: QueryOptions = {}
  ): Promise<T[]> {
    const cacheKey = this.generateCacheKey(collection, options);
    
    // Try to get from cache first
    if (options.cacheTTL) {
      const cachedResult = await this.cache.get<T[]>(cacheKey, {
        ttl: options.cacheTTL,
        namespace: 'queries'
      });

      if (cachedResult) {
        return cachedResult;
      }
    }

    // Build optimized query
    let query: FirebaseFirestore.Query = this.db.collection(collection);

    // Apply where clauses
    if (options.where) {
      for (const condition of options.where) {
        query = query.where(condition.field, condition.operator, condition.value);
      }
    }

    // Apply ordering
    if (options.orderBy) {
      query = query.orderBy(options.orderBy.field, options.orderBy.direction);
    }

    // Apply limit
    if (options.limit) {
      query = query.limit(options.limit);
    }

    // Execute query
    const snapshot = await query.get();
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as T[];

    // Cache results if TTL is specified
    if (options.cacheTTL) {
      await this.cache.set(cacheKey, results, {
        ttl: options.cacheTTL,
        namespace: 'queries'
      });
    }

    return results;
  }

  /**
   * Batch get documents with caching
   */
  async batchGet<T>(
    collection: string,
    ids: string[],
    options: { cacheTTL?: number } = {}
  ): Promise<T[]> {
    const cacheKey = `batch:${collection}:${ids.sort().join(',')}`;
    
    // Try cache first
    if (options.cacheTTL) {
      const cachedResult = await this.cache.get<T[]>(cacheKey, {
        ttl: options.cacheTTL,
        namespace: 'queries'
      });

      if (cachedResult) {
        return cachedResult;
      }
    }

    // Split into chunks of 10 (Firestore limit)
    const chunks = [];
    for (let i = 0; i < ids.length; i += 10) {
      chunks.push(ids.slice(i, i + 10));
    }

    // Execute batch gets
    const results: T[] = [];
    for (const chunk of chunks) {
      const refs = chunk.map(id => this.db.collection(collection).doc(id));
      const snapshots = await this.db.getAll(...refs);
      
      for (const doc of snapshots) {
        if (doc.exists) {
          results.push({ id: doc.id, ...doc.data() } as T);
        }
      }
    }

    // Cache results
    if (options.cacheTTL) {
      await this.cache.set(cacheKey, results, {
        ttl: options.cacheTTL,
        namespace: 'queries'
      });
    }

    return results;
  }

  /**
   * Generate cache key for query
   */
  private generateCacheKey(collection: string, options: QueryOptions): string {
    const parts = [collection];

    if (options.where) {
      const whereString = options.where
        .map(w => `${w.field}${w.operator}${JSON.stringify(w.value)}`)
        .sort()
        .join('|');
      parts.push(`where:${whereString}`);
    }

    if (options.orderBy) {
      parts.push(`orderBy:${options.orderBy.field}:${options.orderBy.direction}`);
    }

    if (options.limit) {
      parts.push(`limit:${options.limit}`);
    }

    return parts.join(':');
  }

  /**
   * Clear query cache for a collection
   */
  async clearQueryCache(collection: string): Promise<void> {
    await this.cache.clear(`queries:${collection}`);
  }
} 