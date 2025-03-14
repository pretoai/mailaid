"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.knowledgeBaseFunctions = void 0;
const https_1 = require("firebase-functions/v2/https");
const https_2 = require("firebase-functions/v2/https");
const errorHandling_1 = require("../utils/errorHandling");
const config_1 = require("../config");
const firebase_1 = __importDefault(require("../config/firebase"));
exports.knowledgeBaseFunctions = {
    // Create or update knowledge entry
    upsertEntry: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        if (!request.auth) {
            throw new https_2.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const data = request.data;
            const userId = request.auth.uid;
            if (!data.title || !data.content || !data.category) {
                throw new https_2.HttpsError('invalid-argument', 'Missing required fields');
            }
            const entry = {
                id: data.id || firebase_1.default.firestore().collection('knowledgeBase').doc().id,
                title: data.title,
                content: data.content,
                category: data.category,
                tags: data.tags || [],
                createdAt: data.createdAt || firebase_1.default.firestore.Timestamp.now(),
                updatedAt: firebase_1.default.firestore.Timestamp.now(),
                userId
            };
            await firebase_1.default
                .firestore()
                .collection('knowledgeBase')
                .doc(entry.id)
                .set(entry);
            return entry;
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Search knowledge base
    search: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        var _a;
        if (!request.auth) {
            throw new https_2.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const query = request.data;
            const userId = request.auth.uid;
            let baseQuery = firebase_1.default
                .firestore()
                .collection('knowledgeBase')
                .where('userId', '==', userId);
            if (query.category) {
                baseQuery = baseQuery.where('category', '==', query.category);
            }
            if ((_a = query.tags) === null || _a === void 0 ? void 0 : _a.length) {
                baseQuery = baseQuery.where('tags', 'array-contains-any', query.tags);
            }
            const snapshot = await baseQuery
                .orderBy('updatedAt', 'desc')
                .limit(query.limit || 10)
                .offset(query.offset || 0)
                .get();
            const entries = snapshot.docs.map(doc => doc.data());
            if (query.searchTerm) {
                const searchTerms = query.searchTerm.toLowerCase().split(/\s+/);
                return entries.filter(entry => searchTerms.every(term => entry.title.toLowerCase().includes(term) ||
                    entry.content.toLowerCase().includes(term)));
            }
            return entries;
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Delete knowledge entry
    deleteEntry: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        if (!request.auth) {
            throw new https_2.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const data = request.data;
            const userId = request.auth.uid;
            if (!data.id) {
                throw new https_2.HttpsError('invalid-argument', 'Entry ID is required');
            }
            const docRef = firebase_1.default
                .firestore()
                .collection('knowledgeBase')
                .doc(data.id);
            const doc = await docRef.get();
            if (!doc.exists) {
                throw new https_2.HttpsError('not-found', 'Entry not found');
            }
            const entry = doc.data();
            if (entry.userId !== userId) {
                throw new https_2.HttpsError('permission-denied', 'You can only delete your own entries');
            }
            await docRef.delete();
            return { success: true };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Get knowledge entry by ID
    getEntry: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        if (!request.auth) {
            throw new https_2.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const data = request.data;
            const userId = request.auth.uid;
            if (!data.id) {
                throw new https_2.HttpsError('invalid-argument', 'Entry ID is required');
            }
            const doc = await firebase_1.default
                .firestore()
                .collection('knowledgeBase')
                .doc(data.id)
                .get();
            if (!doc.exists) {
                throw new https_2.HttpsError('not-found', 'Entry not found');
            }
            const entry = doc.data();
            if (entry.userId !== userId) {
                throw new https_2.HttpsError('permission-denied', 'You can only access your own entries');
            }
            return entry;
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    })
};
//# sourceMappingURL=knowledgeBase.js.map