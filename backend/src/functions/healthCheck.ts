import { onRequest } from 'firebase-functions/v2/https';
import { getRuntimeOptions } from '../config';
import express, { Request, Response } from 'express';
import { corsMiddleware, applyCorsHeaders } from '../utils/cors';

const app = express();

// Enable CORS pre-flight for all routes
app.options('*', (req: Request, res: Response) => {
  if (!applyCorsHeaders(req, res)) {
    res.status(204).end();
  }
});

// Apply CORS middleware
app.use(corsMiddleware);

// Apply CORS headers to all responses
app.use((req: Request, res: Response, next) => {
  applyCorsHeaders(req, res);
  if (!res.headersSent) {
    next();
  }
});

// Health check endpoint - GET
app.get('/', (req: Request, res: Response) => {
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
app.post('/', (req: Request, res: Response) => {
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

export const healthCheck = onRequest(
  {
    ...getRuntimeOptions('default'),
    cors: true, // Enable CORS at the function level
    maxInstances: 10
  },
  app
); 