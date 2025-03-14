"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getErrorAnalytics = getErrorAnalytics;
exports.getPerformanceAnalytics = getPerformanceAnalytics;
exports.calculatePercentile = calculatePercentile;
exports.cleanupOldLogs = cleanupOldLogs;
exports.analyzeEmailContent = analyzeEmailContent;
const firebase_1 = __importDefault(require("../config/firebase"));
async function getErrorAnalytics(startTime, endTime = new Date()) {
    const db = firebase_1.default.firestore();
    const errorLogs = await db
        .collection('errorLogs')
        .where('timestamp', '>=', startTime)
        .where('timestamp', '<=', endTime)
        .orderBy('timestamp', 'desc')
        .get();
    const errorsByType = {};
    const recentErrors = [];
    errorLogs.forEach(doc => {
        const error = doc.data();
        errorsByType[error.name] = (errorsByType[error.name] || 0) + 1;
        if (recentErrors.length < 10) {
            recentErrors.push({
                name: error.name,
                message: error.message,
                timestamp: error.timestamp
            });
        }
    });
    return {
        totalErrors: errorLogs.size,
        errorsByType,
        recentErrors
    };
}
async function getPerformanceAnalytics(functionName, startTime, endTime = new Date()) {
    const db = firebase_1.default.firestore();
    const perfLogs = await db
        .collection('performanceLogs')
        .where('functionName', '==', functionName)
        .where('timestamp', '>=', startTime)
        .where('timestamp', '<=', endTime)
        .get();
    const durations = [];
    let successCount = 0;
    perfLogs.forEach(doc => {
        const data = doc.data();
        durations.push(data.duration);
        if (data.success)
            successCount++;
    });
    // Calculate statistics
    const totalCalls = perfLogs.size;
    const successRate = totalCalls > 0 ? (successCount / totalCalls) * 100 : 0;
    // Calculate average duration
    const averageDuration = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0;
    // Calculate 95th percentile
    const p95Duration = calculatePercentile(durations, 95);
    return {
        averageDuration,
        p95Duration,
        successRate,
        totalCalls
    };
}
function calculatePercentile(values, percentile) {
    if (values.length === 0)
        return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index];
}
// Function to clean up old logs
async function cleanupOldLogs(daysToKeep = 30) {
    const db = firebase_1.default.firestore();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    const collections = ['errorLogs', 'performanceLogs'];
    for (const collection of collections) {
        const oldLogs = await db
            .collection(collection)
            .where('timestamp', '<', cutoffDate)
            .get();
        const batch = db.batch();
        oldLogs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
    }
}
async function analyzeEmailContent(content) {
    // TODO: Implement actual NLP analysis using a service like Google Cloud Natural Language API
    // For now, returning mock data
    return {
        sentiment: {
            score: 0.8,
            magnitude: 0.9
        },
        topics: ['business', 'meeting'],
        entities: [
            {
                name: 'Meeting',
                type: 'EVENT',
                salience: 0.8
            }
        ],
        actionItems: ['Schedule follow-up meeting']
    };
}
//# sourceMappingURL=analytics.js.map