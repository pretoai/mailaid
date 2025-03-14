import { Request, Response } from 'express';
import { config } from '../config';

export function validateOrigin(allowedOrigins: string[] = config.security.allowedOrigins) {
  return (req: Request, res: Response, next: Function) => {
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

export function validatePayloadSize(maxSize: number = config.security.maxPayloadSize) {
  return (req: Request, res: Response, next: Function) => {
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

export function applySecurityMiddleware() {
  return (req: Request, res: Response, next: Function) => {
    // Validate origin for CORS
    const origin = req.headers.origin;
    if (origin && !config.security.allowedOrigins.includes(origin)) {
      return res.status(403).json({
        error: 'Origin not allowed'
      });
    }

    // Validate content length
    const contentLength = parseInt(req.headers['content-length'] || '0', 10);
    if (contentLength > config.security.maxPayloadSize) {
      return res.status(413).json({
        error: 'Payload too large'
      });
    }

    next();
    return;
  };
} 