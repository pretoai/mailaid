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
exports.emailAnalysis = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const language_1 = require("@google-cloud/language");
const errorHandling_1 = require("../utils/errorHandling");
const config_1 = require("../config");
const rateLimit_1 = require("../utils/rateLimit");
const textAnalysis_1 = require("../utils/textAnalysis");
const languageClient = new language_1.LanguageServiceClient();
const rateLimitService = new rateLimit_1.RateLimitService();
const textAnalysisService = new textAnalysis_1.TextAnalysisService(languageClient);
exports.emailAnalysis = {
    // Analyze new email
    analyzeNewEmail: functions
        .runWith((0, config_1.getRuntimeOptions)('emailAnalysis'))
        .https.onCall(async (data, context) => {
        var _a;
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            // Check rate limit
            const isLimited = await rateLimitService.checkRateLimit(context.auth.uid, 'emailAnalysis');
            if (isLimited) {
                throw new functions.https.HttpsError('resource-exhausted', 'Rate limit exceeded');
            }
            // Validate input
            if (!data.content || !((_a = data.metadata) === null || _a === void 0 ? void 0 : _a.id)) {
                throw new functions.https.HttpsError('invalid-argument', 'Invalid email data');
            }
            // Analyze text
            const analysis = await textAnalysisService.analyzeText(data.content);
            // Store results
            const result = {
                emailId: data.metadata.id,
                userId: context.auth.uid,
                content: data.content,
                metadata: data.metadata,
                analysis: {
                    sentiment: analysis.sentiment,
                    topics: analysis.topics,
                    entities: analysis.entities
                },
                createdAt: admin.firestore.Timestamp.now()
            };
            await admin
                .firestore()
                .collection('emailAnalysis')
                .doc(data.metadata.id)
                .set(result);
            return result;
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Batch analyze emails
    batchAnalyze: functions
        .runWith((0, config_1.getRuntimeOptions)('batchAnalysis'))
        .https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            if (!Array.isArray(data.emails) || data.emails.length === 0) {
                throw new functions.https.HttpsError('invalid-argument', 'Invalid input');
            }
            const results = [];
            const batch = admin.firestore().batch();
            for (const email of data.emails) {
                const analysis = await textAnalysisService.analyzeText(email.content);
                const result = {
                    emailId: email.metadata.id,
                    userId: context.auth.uid,
                    content: email.content,
                    metadata: email.metadata,
                    analysis: {
                        sentiment: analysis.sentiment,
                        topics: analysis.topics,
                        entities: analysis.entities
                    },
                    createdAt: admin.firestore.Timestamp.now()
                };
                const docRef = admin
                    .firestore()
                    .collection('emailAnalysis')
                    .doc(email.metadata.id);
                batch.set(docRef, result);
                results.push(result);
            }
            await batch.commit();
            return results;
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Get rate limit status
    getRateLimit: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            return await rateLimitService.getRateLimitStatus(context.auth.uid, 'emailAnalysis');
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    })
};
//# sourceMappingURL=emailAnalysis.js.map