"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchFunctions = void 0;
const https_1 = require("firebase-functions/v2/https");
const https_2 = require("firebase-functions/v2/https");
const errorHandling_1 = require("../utils/errorHandling");
const config_1 = require("../config");
const firebase_1 = __importDefault(require("../config/firebase"));
exports.searchFunctions = {
    // Search email analysis
    searchEmails: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        var _a, _b, _c, _d, _e;
        if (!request.auth) {
            throw new https_2.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const data = request.data;
            const userId = request.auth.uid;
            const page = data.page || 1;
            const limit = data.limit || 10;
            const offset = (page - 1) * limit;
            // Build query conditions
            let baseQuery = firebase_1.default
                .firestore()
                .collection('emailAnalysis')
                .where('userId', '==', userId);
            if ((_a = data.filters) === null || _a === void 0 ? void 0 : _a.startDate) {
                baseQuery = baseQuery.where('metadata.date', '>=', data.filters.startDate);
            }
            if ((_b = data.filters) === null || _b === void 0 ? void 0 : _b.endDate) {
                baseQuery = baseQuery.where('metadata.date', '<=', data.filters.endDate);
            }
            if ((_c = data.filters) === null || _c === void 0 ? void 0 : _c.sentiment) {
                baseQuery = baseQuery.where('analysis.sentiment', '==', data.filters.sentiment);
            }
            // Execute query
            const snapshot = await baseQuery
                .orderBy('metadata.date', 'desc')
                .get();
            let results = snapshot.docs.map(doc => (Object.assign(Object.assign({}, doc.data()), { id: doc.id })));
            // Filter by search term and labels if provided
            if (data.term) {
                const searchTerms = data.term.toLowerCase().split(/\s+/);
                results = results.filter(result => searchTerms.every(term => result.content.toLowerCase().includes(term) ||
                    result.metadata.subject.toLowerCase().includes(term) ||
                    result.metadata.from.toLowerCase().includes(term)));
            }
            if ((_e = (_d = data.filters) === null || _d === void 0 ? void 0 : _d.labels) === null || _e === void 0 ? void 0 : _e.length) {
                results = results.filter(result => data.filters.labels.every(label => { var _a; return (_a = result.metadata.labels) === null || _a === void 0 ? void 0 : _a.includes(label); }));
            }
            // Calculate relevance scores
            results = results.map(result => (Object.assign(Object.assign({}, result), { score: calculateRelevanceScore(result, data.term) })));
            // Sort by score and apply pagination
            results.sort((a, b) => b.score - a.score);
            const paginatedResults = results.slice(offset, offset + limit);
            return {
                results: paginatedResults,
                total: results.length,
                page,
                totalPages: Math.ceil(results.length / limit)
            };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Get search suggestions
    getSuggestions: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        if (!request.auth) {
            throw new https_2.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const data = request.data;
            const userId = request.auth.uid;
            const term = data.term.toLowerCase();
            // Get recent email analysis
            const snapshot = await firebase_1.default
                .firestore()
                .collection('emailAnalysis')
                .where('userId', '==', userId)
                .orderBy('metadata.date', 'desc')
                .limit(50)
                .get();
            // Extract unique entities and topics
            const suggestions = new Set();
            snapshot.docs.forEach(doc => {
                const result = doc.data();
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
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    })
};
// Helper function to calculate relevance score
function calculateRelevanceScore(result, searchTerm) {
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
        if (result.analysis.entities.some(entity => entity.name.toLowerCase().includes(term))) {
            score += 1.5;
        }
        // Topic match
        if (result.analysis.topics.some(topic => topic.toLowerCase().includes(term))) {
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
//# sourceMappingURL=searchOperations.js.map