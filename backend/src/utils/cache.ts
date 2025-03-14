import * as admin from 'firebase-admin';
import { config } from '../config';

interface CacheOptions {
  ttl: number; // Time to live in seconds
  namespace?: string;
}

export class CacheService {
  private db: FirebaseFirestore.Firestore;
  private defaultTTL: number;

  constructor() {
    this.db = admin.firestore();
    this.defaultTTL = config.cache?.defaultTTL || 3600; // 1 hour default
  }

  private getCacheKey(key: string, namespace?: string): string {
    return namespace ? `${namespace}:${key}` : key;
  }

  private getCacheRef(key: string) {
    return this.db.collection('cache').doc(key);
  }

  async get<T>(key: string, options: Partial<CacheOptions> = {}): Promise<T | null> {
    const cacheKey = this.getCacheKey(key, options.namespace);
    const cacheRef = this.getCacheRef(cacheKey);

    try {
      const doc = await cacheRef.get();
      if (!doc.exists) {
        return null;
      }

      const data = doc.data();
      if (!data) {
        return null;
      }

      // Check if cache is expired
      const now = Date.now();
      if (data.expiresAt.toMillis() < now) {
        await this.delete(key, options);
        return null;
      }

      return data.value as T;
    } catch (error) {
      console.warn('Cache read error:', error);
      return null;
    }
  }

  async set<T>(key: string, value: T, options: Partial<CacheOptions> = {}): Promise<void> {
    const cacheKey = this.getCacheKey(key, options.namespace);
    const cacheRef = this.getCacheRef(cacheKey);
    const ttl = options.ttl || this.defaultTTL;

    try {
      await cacheRef.set({
        value,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt: admin.firestore.Timestamp.fromMillis(Date.now() + (ttl * 1000))
      });
    } catch (error) {
      console.error('Cache write error:', error);
    }
  }

  async delete(key: string, options: Partial<CacheOptions> = {}): Promise<void> {
    const cacheKey = this.getCacheKey(key, options.namespace);
    const cacheRef = this.getCacheRef(cacheKey);

    try {
      await cacheRef.delete();
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  async clear(namespace?: string): Promise<void> {
    try {
      const batch = this.db.batch();
      const query = namespace
        ? this.db.collection('cache').where('namespace', '==', namespace)
        : this.db.collection('cache');
      
      const snapshot = await query.get();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  // Cleanup expired cache entries
  async cleanup(): Promise<void> {
    try {
      const now = admin.firestore.Timestamp.now();
      const snapshot = await this.db
        .collection('cache')
        .where('expiresAt', '<', now)
        .get();

      const batch = this.db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    } catch (error) {
      console.error('Cache cleanup error:', error);
    }
  }
} 