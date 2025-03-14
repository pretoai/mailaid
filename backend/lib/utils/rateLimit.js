"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitService = void 0;
// import * as functions from 'firebase-functions';
const firebase_1 = __importDefault(require("../config/firebase"));
const DEFAULT_CONFIG = {
    maxRequests: 100, // 100 requests
    windowMs: 3600000, // per hour
};
class RateLimitService {
    constructor() {
        this.db = firebase_1.default.firestore();
    }
    async checkRateLimit(userId, operation, config = DEFAULT_CONFIG) {
        const now = Date.now();
        const windowStart = now - config.windowMs;
        try {
            const rateLimitRef = this.db
                .collection('rateLimits')
                .doc(`${userId}:${operation}`);
            const result = await this.db.runTransaction(async (transaction) => {
                const doc = await transaction.get(rateLimitRef);
                const data = doc.data();
                if (!data) {
                    // First request
                    transaction.set(rateLimitRef, {
                        userId,
                        operation,
                        count: 1,
                        windowStart: now
                    });
                    return false;
                }
                if (data.windowStart < windowStart) {
                    // Window expired, reset counter
                    transaction.set(rateLimitRef, {
                        userId,
                        operation,
                        count: 1,
                        windowStart: now
                    });
                    return false;
                }
                if (data.count >= config.maxRequests) {
                    // Rate limit exceeded
                    return true;
                }
                // Increment counter
                transaction.update(rateLimitRef, {
                    count: firebase_1.default.firestore.FieldValue.increment(1)
                });
                return false;
            });
            return result;
        }
        catch (error) {
            console.error('Rate limit check error:', error);
            return false; // Allow request on error
        }
    }
    async getRateLimitStatus(userId, operation) {
        try {
            const doc = await this.db
                .collection('rateLimits')
                .doc(`${userId}:${operation}`)
                .get();
            const data = doc.data();
            const now = Date.now();
            if (!data || data.windowStart < now - DEFAULT_CONFIG.windowMs) {
                return {
                    remainingRequests: DEFAULT_CONFIG.maxRequests,
                    resetTime: now + DEFAULT_CONFIG.windowMs,
                    isLimited: false
                };
            }
            const remainingRequests = Math.max(0, DEFAULT_CONFIG.maxRequests - data.count);
            const resetTime = data.windowStart + DEFAULT_CONFIG.windowMs;
            return {
                remainingRequests,
                resetTime,
                isLimited: remainingRequests === 0
            };
        }
        catch (error) {
            console.error('Rate limit status error:', error);
            return {
                remainingRequests: 0,
                resetTime: Date.now() + DEFAULT_CONFIG.windowMs,
                isLimited: true
            };
        }
    }
    async cleanup() {
        try {
            const now = Date.now();
            const windowStart = now - DEFAULT_CONFIG.windowMs;
            const snapshot = await this.db
                .collection('rateLimits')
                .where('windowStart', '<', windowStart)
                .get();
            const batch = this.db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
        catch (error) {
            console.error('Rate limit cleanup error:', error);
        }
    }
}
exports.RateLimitService = RateLimitService;
//# sourceMappingURL=rateLimit.js.map