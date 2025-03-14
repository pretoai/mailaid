"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthCheck = void 0;
const https_1 = require("firebase-functions/v2/https");
const config_1 = require("../config");
const express_1 = __importDefault(require("express"));
const cors_1 = require("../utils/cors");
const app = (0, express_1.default)();
// Enable CORS pre-flight for all routes
app.options('*', (req, res) => {
    if (!(0, cors_1.applyCorsHeaders)(req, res)) {
        res.status(204).end();
    }
});
// Apply CORS middleware
app.use(cors_1.corsMiddleware);
// Apply CORS headers to all responses
app.use((req, res, next) => {
    (0, cors_1.applyCorsHeaders)(req, res);
    if (!res.headersSent) {
        next();
    }
});
// Health check endpoint - GET
app.get('/', (req, res) => {
    res.status(200).json({
        data: {
            status: 'ok',
            timestamp: new Date().toISOString(),
            origin: req.headers.origin || 'unknown',
            environment: process.env.NODE_ENV || 'unknown',
            method: 'GET'
        }
    });
});
// Health check endpoint - POST
app.post('/', (req, res) => {
    res.status(200).json({
        data: {
            status: 'ok',
            timestamp: new Date().toISOString(),
            origin: req.headers.origin || 'unknown',
            environment: process.env.NODE_ENV || 'unknown',
            method: 'POST',
            body: req.body
        }
    });
});
exports.healthCheck = (0, https_1.onRequest)(Object.assign(Object.assign({}, (0, config_1.getRuntimeOptions)('default')), { cors: true, maxInstances: 10 }), app);
//# sourceMappingURL=healthCheck.js.map