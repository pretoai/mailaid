import cors from 'cors';
import { CorsOptions } from 'cors';

export const corsOptions: CorsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean | string[]) => void) => {
    const allowedOrigins = [
      'https://mail.google.com',
      'https://inbox.google.com',
      'http://localhost:3000',
      'http://127.0.0.1:4000',
      'http://127.0.0.1:9099',
      'http://127.0.0.1:5003',
      'http://127.0.0.1:8080',
      'http://127.0.0.1:9199'
    ];

    // Allow Chrome extensions
    if (origin && origin.startsWith('chrome-extension://')) {
      callback(null, true);
      return;
    }

    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      callback(null, true);
      return;
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log('Origin not allowed:', origin);
      // Still allow the request in development
      if (process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Origin',
    'X-Requested-With',
    'Accept',
    'Access-Control-Allow-Origin'
  ],
  credentials: true,
  maxAge: 86400 // 24 hours
};

// Create a CORS middleware instance
export const corsMiddleware = cors(corsOptions);

// Helper function to apply CORS headers explicitly
export const applyCorsHeaders = (req: any, res: any) => {
  const origin = req.headers.origin || '*';
  
  // In development, allow all origins
  if (process.env.NODE_ENV === 'development') {
    res.set('Access-Control-Allow-Origin', origin);
  } else {
    // In production, check if origin is allowed
    const allowedOrigins = [
      'https://mail.google.com',
      'https://inbox.google.com'
    ];
    
    if (origin.startsWith('chrome-extension://') || allowedOrigins.includes(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
    } else {
      res.set('Access-Control-Allow-Origin', 'https://mail.google.com');
    }
  }

  res.set('Access-Control-Allow-Credentials', 'true');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 
    'Content-Type, Authorization, Origin, X-Requested-With, Accept, Access-Control-Allow-Origin');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Max-Age', '86400');
    res.status(204).end();
    return true;
  }
  return false;
};