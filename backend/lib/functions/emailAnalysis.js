"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailAnalysisFunctions = void 0;
const https_1 = require("firebase-functions/v2/https");
const firebase_1 = require("../firebase");
const config_1 = require("../config");
const analytics_1 = require("../utils/analytics");
exports.emailAnalysisFunctions = {
    analyzeEmail: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('emailAnalysis'), async (request) => {
        const { emailContent, userId } = request.data;
        if (!emailContent || !userId) {
            throw new Error('Missing required parameters: emailContent or userId');
        }
        const analysis = await (0, analytics_1.analyzeEmailContent)(emailContent);
        // Store the analysis result
        await firebase_1.db.collection('emailAnalysis').add({
            userId,
            emailContent,
            analysis,
            timestamp: new Date()
        });
        return analysis;
    }),
    batchAnalyze: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('batchAnalysis'), async (request) => {
        const { emails, userId } = request.data;
        if (!Array.isArray(emails) || !userId) {
            throw new Error('Missing required parameters: emails array or userId');
        }
        const results = await Promise.all(emails.map(email => (0, analytics_1.analyzeEmailContent)(email)));
        // Store batch analysis results
        await Promise.all(results.map((analysis, index) => firebase_1.db.collection('emailAnalysis').add({
            userId,
            emailContent: emails[index],
            analysis,
            timestamp: new Date()
        })));
        return results;
    })
};
//# sourceMappingURL=emailAnalysis.js.map