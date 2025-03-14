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
exports.getErrorAnalytics = getErrorAnalytics;
exports.getPerformanceAnalytics = getPerformanceAnalytics;
exports.calculatePercentile = calculatePercentile;
exports.cleanupOldLogs = cleanupOldLogs;
const admin = __importStar(require("firebase-admin"));
async function getErrorAnalytics(startTime, endTime = new Date()) {
    const db = admin.firestore();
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
    const db = admin.firestore();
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
    const db = admin.firestore();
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
//# sourceMappingURL=analytics.js.map