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
exports.searchFunctions = void 0;
const functions = __importStar(require("firebase-functions"));
const errorHandling_1 = require("../utils/errorHandling");
const config_1 = require("../config");
const queryOptimizer_1 = require("../utils/queryOptimizer");
exports.searchFunctions = {
    // Search email analysis
    searchEmails: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        var _a, _b, _c, _d, _e;
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const queryOptimizer = new queryOptimizer_1.QueryOptimizer();
            const page = data.page || 1;
            const limit = data.limit || 10;
            const offset = (page - 1) * limit;
            // Build query conditions
            const conditions = [
                { field: 'userId', operator: '==', value: context.auth.uid }
            ];
            if ((_a = data.filters) === null || _a === void 0 ? void 0 : _a.startDate) {
                conditions.push({
                    field: 'metadata.date',
                    operator: '>=',
                    value: data.filters.startDate
                });
            }
            if ((_b = data.filters) === null || _b === void 0 ? void 0 : _b.endDate) {
                conditions.push({
                    field: 'metadata.date',
                    operator: '<=',
                    value: data.filters.endDate
                });
            }
            if ((_c = data.filters) === null || _c === void 0 ? void 0 : _c.sentiment) {
                conditions.push({
                    field: 'analysis.sentiment',
                    operator: '==',
                    value: data.filters.sentiment
                });
            }
            // Execute optimized search query
            const results = await queryOptimizer.optimizeQuery('emailAnalysis', {
                where: conditions,
                orderBy: { field: 'metadata.date', direction: 'desc' },
                limit: limit,
                cacheTTL: 300 // Cache for 5 minutes
            });
            // Filter by search term and labels if provided
            let filteredResults = results;
            if (data.term) {
                const searchTerm = data.term.toLowerCase();
                filteredResults = results.filter(result => result.content.toLowerCase().includes(searchTerm) ||
                    result.metadata.subject.toLowerCase().includes(searchTerm) ||
                    result.metadata.from.toLowerCase().includes(searchTerm));
            }
            if ((_e = (_d = data.filters) === null || _d === void 0 ? void 0 : _d.labels) === null || _e === void 0 ? void 0 : _e.length) {
                filteredResults = filteredResults.filter(result => data.filters.labels.every(label => { var _a; return (_a = result.metadata.labels) === null || _a === void 0 ? void 0 : _a.includes(label); }));
            }
            // Calculate relevance scores
            const scoredResults = filteredResults.map(result => (Object.assign(Object.assign({}, result), { score: calculateRelevanceScore(result, data.term) })));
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
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Get search suggestions
    getSuggestions: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const queryOptimizer = new queryOptimizer_1.QueryOptimizer();
            const term = data.term.toLowerCase();
            // Get recent email analysis
            const results = await queryOptimizer.optimizeQuery('emailAnalysis', {
                where: [
                    { field: 'userId', operator: '==', value: context.auth.uid }
                ],
                orderBy: { field: 'metadata.date', direction: 'desc' },
                limit: 50,
                cacheTTL: 300
            });
            // Extract unique entities and topics
            const suggestions = new Set();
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