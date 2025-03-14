interface Config {
  functions: {
    timeouts: {
      emailAnalysis: number;
      batchAnalysis: number;
      backup: number;
      restore: number;
      default: number;
    };
  };
  storage: {
    bucketName: string;
  };
  logging: {
    retentionDays: number;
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
}

export const config: Config = {
  functions: {
    timeouts: {
      emailAnalysis: 540, // 9 minutes
      batchAnalysis: 540, // 9 minutes
      backup: 540,        // 9 minutes
      restore: 540,       // 9 minutes
      default: 300,       // 5 minutes
    },
  },
  storage: {
    bucketName: 'mailaid-ce.appspot.com',
  },
  logging: {
    retentionDays: 30,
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
  }
};

export const getRuntimeOptions = (functionName: keyof Config['functions']['timeouts']) => ({
  timeoutSeconds: config.functions.timeouts[functionName],
  memory: '1GiB' as const
}); 