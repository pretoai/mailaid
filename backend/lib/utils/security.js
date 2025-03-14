"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityService = void 0;
const config_1 = require("../config");
class SecurityService {
    /**
     * Get security headers for HTTP responses
     */
    static getSecurityHeaders() {
        return {
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            'X-Frame-Options': 'DENY',
            'X-Content-Type-Options': 'nosniff',
            'X-XSS-Protection': '1; mode=block',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Content-Security-Policy': this.getCSP(),
            'Permissions-Policy': this.getPermissionsPolicy()
        };
    }
    /**
     * Generate Content Security Policy
     */
    static getCSP() {
        const policies = [
            "default-src 'self'",
            "script-src 'self' https://apis.google.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "img-src 'self' data: https:",
            "font-src 'self' https://fonts.gstatic.com",
            "connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'"
        ];
        return policies.join('; ');
    }
    /**
     * Generate Permissions Policy
     */
    static getPermissionsPolicy() {
        const policies = [
            'accelerometer=()',
            'ambient-light-sensor=()',
            'autoplay=()',
            'battery=()',
            'camera=()',
            'display-capture=()',
            'document-domain=()',
            'encrypted-media=()',
            'execution-while-not-rendered=()',
            'execution-while-out-of-viewport=()',
            'gyroscope=()',
            'magnetometer=()',
            'microphone=()',
            'midi=()',
            'navigation-override=()',
            'payment=()',
            'picture-in-picture=()',
            'publickey-credentials-get=()',
            'sync-xhr=()',
            'usb=()',
            'wake-lock=()',
            'xr-spatial-tracking=()'
        ];
        return policies.join(', ');
    }
    /**
     * Validate origin for CORS
     */
    static validateOrigin(origin) {
        const allowedOrigins = config_1.config.security.allowedOrigins;
        return allowedOrigins.some(allowed => {
            if (allowed.includes('*')) {
                const pattern = new RegExp('^' + allowed.replace('*', '.*') + '$');
                return pattern.test(origin);
            }
            return allowed === origin;
        });
    }
    /**
     * Validate request payload size
     */
    static validatePayloadSize(size) {
        return size <= config_1.config.security.maxPayloadSize;
    }
    /**
     * Create a middleware for Express apps
     */
    static createSecurityMiddleware() {
        return (req, res, next) => {
            // Add security headers
            const headers = this.getSecurityHeaders();
            Object.entries(headers).forEach(([key, value]) => {
                res.set(key, value);
            });
            // Validate origin for CORS
            const origin = req.get('origin');
            if (origin && !this.validateOrigin(origin)) {
                res.status(403).send('Forbidden');
                return;
            }
            // Validate content length
            const contentLength = parseInt(req.get('content-length') || '0');
            if (!this.validatePayloadSize(contentLength)) {
                res.status(413).send('Payload Too Large');
                return;
            }
            next();
        };
    }
    /**
     * Sanitize user input
     */
    static sanitizeInput(input) {
        if (typeof input === 'string') {
            // Remove potentially dangerous characters and HTML
            return input
                .replace(/<[^>]*>/g, '') // Remove HTML tags
                .replace(/[^\w\s.,!?@-]/g, ''); // Allow only safe characters
        }
        if (Array.isArray(input)) {
            return input.map(item => this.sanitizeInput(item));
        }
        if (typeof input === 'object' && input !== null) {
            const sanitized = {};
            for (const [key, value] of Object.entries(input)) {
                sanitized[key] = this.sanitizeInput(value);
            }
            return sanitized;
        }
        return input;
    }
    /**
     * Validate and sanitize email
     */
    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    /**
     * Generate secure random string
     */
    static generateSecureToken(length = 32) {
        const array = new Uint8Array(length);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }
}
exports.SecurityService = SecurityService;
//# sourceMappingURL=security.js.map