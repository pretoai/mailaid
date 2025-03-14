"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRuntimeOptions = exports.config = void 0;
exports.config = {
    functions: {
        timeouts: {
            emailAnalysis: 120, // 2 minutes
            batchAnalysis: 300, // 5 minutes
            backup: 540, // 9 minutes
            restore: 540, // 9 minutes
            default: 60 // 1 minute
        },
        memory: {
            emailAnalysis: '1GB',
            batchAnalysis: '2GB',
            backup: '2GB',
            restore: '2GB',
            default: '256MB'
        },
        retries: {
            maxAttempts: 3,
            backoffFactor: 1.5
        }
    },
    cache: {
        defaultTTL: 3600, // 1 hour
        queryTTL: 300, // 5 minutes
        maxSize: 100 * 1024 // 100KB
    },
    security: {
        allowedOrigins: [
            'https://mail.google.com',
            'https://mailaid.app'
        ],
        maxPayloadSize: 10 * 1024 * 1024 // 10MB
    },
    logging: {
        retentionDays: 30
    },
    storage: {
        bucketName: process.env.FIREBASE_STORAGE_BUCKET || 'mailaid-app.appspot.com'
    }
};
// Runtime options for functions
const getRuntimeOptions = (functionName) => ({
    timeoutSeconds: exports.config.functions.timeouts[functionName] || exports.config.functions.timeouts.default,
    memory: exports.config.functions.memory[functionName] || exports.config.functions.memory.default,
    failurePolicy: true,
    minInstances: 0,
    maxInstances: 10
});
exports.getRuntimeOptions = getRuntimeOptions;
//# sourceMappingURL=config.js.map