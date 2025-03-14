import * as functions from 'firebase-functions';

interface Config {
  functions: {
    timeouts: {
      emailAnalysis: number;
      batchAnalysis: number;
      backup: number;
      restore: number;
      default: number;
    };
    memory: {
      emailAnalysis: functions.RuntimeOptions['memory'];
      batchAnalysis: functions.RuntimeOptions['memory'];
      backup: functions.RuntimeOptions['memory'];
      restore: functions.RuntimeOptions['memory'];
      default: functions.RuntimeOptions['memory'];
    };
    retries: {
      maxAttempts: number;
      backoffFactor: number;
    };
  };
  cache: {
    defaultTTL: number;
    queryTTL: number;
    maxSize: number;
  };
  security: {
    allowedOrigins: string[];
    maxPayloadSize: number;
  };
  logging: {
    retentionDays: number;
  };
  storage: {
    bucketName: string;
  };
}

export const config: Config = {
  functions: {
    timeouts: {
      emailAnalysis: 120, // 2 minutes
      batchAnalysis: 300, // 5 minutes
      backup: 540,        // 9 minutes
      restore: 540,       // 9 minutes
      default: 60         // 1 minute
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
    defaultTTL: 3600,    // 1 hour
    queryTTL: 300,       // 5 minutes
    maxSize: 100 * 1024  // 100KB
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
export const getRuntimeOptions = (functionName: keyof Config['functions']['timeouts']): functions.RuntimeOptions => ({
  timeoutSeconds: config.functions.timeouts[functionName] || config.functions.timeouts.default,
  memory: config.functions.memory[functionName] || config.functions.memory.default,
  failurePolicy: true,
  minInstances: 0,
  maxInstances: 10
}); 