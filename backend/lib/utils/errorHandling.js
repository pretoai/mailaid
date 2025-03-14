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
exports.ValidationError = exports.RateLimitError = void 0;
exports.handleError = handleError;
exports.withPerformanceMonitoring = withPerformanceMonitoring;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
// Custom error types
class RateLimitError extends Error {
    constructor(message) {
        super(message);
        this.name = 'RateLimitError';
    }
}
exports.RateLimitError = RateLimitError;
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
// Error handler that converts errors to Firebase Function errors
function handleError(error) {
    // Log detailed error information to Firebase
    const errorLog = {
        name: error.name,
        message: error.message,
        stack: error.stack,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
    };
    // Log to Cloud Functions logs
    console.error('Function error:', errorLog);
    // Store error in Firestore for analysis
    admin.firestore()
        .collection('errorLogs')
        .add(errorLog)
        .catch(err => console.error('Error logging to Firestore:', err));
    // Map error types to appropriate Firebase error codes
    if (error instanceof RateLimitError) {
        return new functions.https.HttpsError('resource-exhausted', 'Rate limit exceeded. Please try again later.');
    }
    if (error instanceof ValidationError) {
        return new functions.https.HttpsError('invalid-argument', error.message);
    }
    // Default error handling
    return new functions.https.HttpsError('internal', 'An unexpected error occurred.');
}
// Performance monitoring wrapper
function withPerformanceMonitoring(functionName, operation) {
    const startTime = Date.now();
    // Create performance log entry
    const perfLogRef = admin.firestore()
        .collection('performanceLogs')
        .doc();
    return operation()
        .then((result) => {
        const duration = Date.now() - startTime;
        // Log performance metrics to Firestore
        perfLogRef.set({
            functionName,
            duration,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            success: true
        }).catch(err => console.error('Error logging performance:', err));
        // Log to Cloud Functions logs
        console.log('Function performance:', {
            function: functionName,
            duration,
            success: true
        });
        return result;
    })
        .catch((error) => {
        const duration = Date.now() - startTime;
        // Log failed operation
        perfLogRef.set({
            functionName,
            duration,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            success: false,
            error: {
                name: error.name,
                message: error.message
            }
        }).catch(err => console.error('Error logging performance:', err));
        throw error;
    });
}
//# sourceMappingURL=errorHandling.js.map