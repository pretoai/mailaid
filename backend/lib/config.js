"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRuntimeOptions = exports.config = void 0;
exports.config = {
    functions: {
        timeouts: {
            emailAnalysis: 540, // 9 minutes
            batchAnalysis: 540, // 9 minutes
            backup: 540, // 9 minutes
            restore: 540, // 9 minutes
            default: 300, // 5 minutes
        },
    },
    storage: {
        bucketName: 'mailaid-ce.appspot.com',
    },
    logging: {
        retentionDays: 30,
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
    }
};
const getRuntimeOptions = (functionName) => ({
    timeoutSeconds: exports.config.functions.timeouts[functionName],
    memory: '1GiB'
});
exports.getRuntimeOptions = getRuntimeOptions;
//# sourceMappingURL=config.js.map