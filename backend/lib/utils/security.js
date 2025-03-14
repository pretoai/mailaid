"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateOrigin = validateOrigin;
exports.validatePayloadSize = validatePayloadSize;
exports.applySecurityMiddleware = applySecurityMiddleware;
const config_1 = require("../config");
function validateOrigin(allowedOrigins = config_1.config.security.allowedOrigins) {
    return (req, res, next) => {
        const origin = req.headers.origin;
        if (!origin || !allowedOrigins.includes(origin)) {
            return res.status(403).json({
                error: 'Origin not allowed'
            });
        }
        next();
        return;
    };
}
function validatePayloadSize(maxSize = config_1.config.security.maxPayloadSize) {
    return (req, res, next) => {
        const contentLength = parseInt(req.headers['content-length'] || '0', 10);
        if (contentLength > maxSize) {
            return res.status(413).json({
                error: 'Payload too large'
            });
        }
        next();
        return;
    };
}
function applySecurityMiddleware() {
    return (req, res, next) => {
        // Validate origin for CORS
        const origin = req.headers.origin;
        if (origin && !config_1.config.security.allowedOrigins.includes(origin)) {
            return res.status(403).json({
                error: 'Origin not allowed'
            });
        }
        // Validate content length
        const contentLength = parseInt(req.headers['content-length'] || '0', 10);
        if (contentLength > config_1.config.security.maxPayloadSize) {
            return res.status(413).json({
                error: 'Payload too large'
            });
        }
        next();
        return;
    };
}
//# sourceMappingURL=security.js.map