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
exports.RateLimitService = void 0;
// import * as functions from 'firebase-functions';
const admin = __importStar(require("firebase-admin"));
const DEFAULT_CONFIG = {
    maxRequests: 100, // 100 requests
    windowMs: 3600000, // per hour
};
class RateLimitService {
    constructor() {
        this.db = admin.firestore();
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
                    count: admin.firestore.FieldValue.increment(1)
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