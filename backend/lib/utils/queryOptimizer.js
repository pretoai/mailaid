"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryOptimizer = void 0;
const admin = __importStar(require("firebase-admin"));
const cache_1 = require("./cache");
class QueryOptimizer {
    constructor() {
        this.cache = new cache_1.CacheService();
        this.db = admin.firestore();
    }
    /**
     * Optimize and execute a Firestore query with caching
     */
    async optimizeQuery(collection, options = {}) {
        const cacheKey = this.generateCacheKey(collection, options);
        // Try to get from cache first
        if (options.cacheTTL) {
            const cachedResult = await this.cache.get(cacheKey, {
                ttl: options.cacheTTL,
                namespace: 'queries'
            });
            if (cachedResult) {
                return cachedResult;
            }
        }
        // Build optimized query
        let query = this.db.collection(collection);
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
        const results = snapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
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
    async batchGet(collection, ids, options = {}) {
        const cacheKey = `batch:${collection}:${ids.sort().join(',')}`;
        // Try cache first
        if (options.cacheTTL) {
            const cachedResult = await this.cache.get(cacheKey, {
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
        const results = [];
        for (const chunk of chunks) {
            const refs = chunk.map(id => this.db.collection(collection).doc(id));
            const snapshots = await this.db.getAll(...refs);
            for (const doc of snapshots) {
                if (doc.exists) {
                    results.push(Object.assign({ id: doc.id }, doc.data()));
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
    generateCacheKey(collection, options) {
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
    async clearQueryCache(collection) {
        await this.cache.clear(`queries:${collection}`);
    }
}
exports.QueryOptimizer = QueryOptimizer;
//# sourceMappingURL=queryOptimizer.js.map