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
exports.knowledgeFunctions = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const errorHandling_1 = require("../utils/errorHandling");
const config_1 = require("../config");
const queryOptimizer_1 = require("../utils/queryOptimizer");
exports.knowledgeFunctions = {
    // Add or update knowledge entry
    upsertEntry: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        var _a, _b, _c;
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const entryId = data.id || admin.firestore().collection('knowledge').doc().id;
            const now = admin.firestore.Timestamp.now();
            const entry = {
                id: entryId,
                userId: context.auth.uid,
                type: data.type || 'custom',
                name: data.name || '',
                description: data.description,
                metadata: {
                    lastInteraction: new Date().toISOString(),
                    interactionCount: ((_a = data.metadata) === null || _a === void 0 ? void 0 : _a.interactionCount) || 0,
                    relatedEmails: ((_b = data.metadata) === null || _b === void 0 ? void 0 : _b.relatedEmails) || [],
                    tags: ((_c = data.metadata) === null || _c === void 0 ? void 0 : _c.tags) || []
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
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Query knowledge base
    query: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        var _a;
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const queryOptimizer = new queryOptimizer_1.QueryOptimizer();
            const page = data.page || 1;
            const limit = data.limit || 10;
            // Build query conditions
            const conditions = [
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
            const results = await queryOptimizer.optimizeQuery('knowledge', {
                where: conditions,
                orderBy: { field: 'metadata.lastInteraction', direction: 'desc' },
                limit: limit,
                cacheTTL: 300
            });
            // Apply additional filters
            let filteredResults = results;
            if (data.searchTerm) {
                const term = data.searchTerm.toLowerCase();
                filteredResults = results.filter(entry => {
                    var _a;
                    return entry.name.toLowerCase().includes(term) ||
                        ((_a = entry.description) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(term)) ||
                        entry.metadata.tags.some(tag => tag.toLowerCase().includes(term));
                });
            }
            if ((_a = data.tags) === null || _a === void 0 ? void 0 : _a.length) {
                filteredResults = filteredResults.filter(entry => data.tags.every(tag => entry.metadata.tags.includes(tag)));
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
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Delete knowledge entry
    deleteEntry: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        var _a;
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const entryRef = admin
                .firestore()
                .collection('knowledge')
                .doc(data.id);
            const entry = await entryRef.get();
            if (!entry.exists) {
                throw new functions.https.HttpsError('not-found', 'Knowledge entry not found');
            }
            if (((_a = entry.data()) === null || _a === void 0 ? void 0 : _a.userId) !== context.auth.uid) {
                throw new functions.https.HttpsError('permission-denied', 'Not authorized to delete this entry');
            }
            await entryRef.delete();
            return { success: true };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Get entry by ID
    getEntry: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const entryRef = admin
                .firestore()
                .collection('knowledge')
                .doc(data.id);
            const entry = await entryRef.get();
            if (!entry.exists) {
                throw new functions.https.HttpsError('not-found', 'Knowledge entry not found');
            }
            const entryData = entry.data();
            if (entryData.userId !== context.auth.uid) {
                throw new functions.https.HttpsError('permission-denied', 'Not authorized to access this entry');
            }
            return entryData;
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    })
};
//# sourceMappingURL=knowledgeBase.js.map