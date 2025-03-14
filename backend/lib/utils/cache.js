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
exports.CacheService = void 0;
const admin = __importStar(require("firebase-admin"));
const config_1 = require("../config");
class CacheService {
    constructor() {
        var _a;
        this.db = admin.firestore();
        this.defaultTTL = ((_a = config_1.config.cache) === null || _a === void 0 ? void 0 : _a.defaultTTL) || 3600; // 1 hour default
    }
    getCacheKey(key, namespace) {
        return namespace ? `${namespace}:${key}` : key;
    }
    getCacheRef(key) {
        return this.db.collection('cache').doc(key);
    }
    async get(key, options = {}) {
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
            return data.value;
        }
        catch (error) {
            console.warn('Cache read error:', error);
            return null;
        }
    }
    async set(key, value, options = {}) {
        const cacheKey = this.getCacheKey(key, options.namespace);
        const cacheRef = this.getCacheRef(cacheKey);
        const ttl = options.ttl || this.defaultTTL;
        try {
            await cacheRef.set({
                value,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                expiresAt: admin.firestore.Timestamp.fromMillis(Date.now() + (ttl * 1000))
            });
        }
        catch (error) {
            console.error('Cache write error:', error);
        }
    }
    async delete(key, options = {}) {
        const cacheKey = this.getCacheKey(key, options.namespace);
        const cacheRef = this.getCacheRef(cacheKey);
        try {
            await cacheRef.delete();
        }
        catch (error) {
            console.error('Cache delete error:', error);
        }
    }
    async clear(namespace) {
        try {
            const batch = this.db.batch();
            const query = namespace
                ? this.db.collection('cache').where('namespace', '==', namespace)
                : this.db.collection('cache');
            const snapshot = await query.get();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
        catch (error) {
            console.error('Cache clear error:', error);
        }
    }
    // Cleanup expired cache entries
    async cleanup() {
        try {
            const now = admin.firestore.Timestamp.now();
            const snapshot = await this.db
                .collection('cache')
                .where('expiresAt', '<', now)
                .get();
            const batch = this.db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
        catch (error) {
            console.error('Cache cleanup error:', error);
        }
    }
}
exports.CacheService = CacheService;
//# sourceMappingURL=cache.js.map