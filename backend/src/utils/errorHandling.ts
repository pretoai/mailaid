import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Custom error types
export class RateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Error handler that converts errors to Firebase Function errors
export function handleError(error: Error): functions.https.HttpsError {
  // Log detailed error information to Firebase
  const errorLog = {
    name: error.name,
    message: error.message,
    stack: error.stack,
    timestamp: admin.firestore.FieldValue.serverTimestamp()
  };

  // Log to Cloud Functions logs
  console.error('Function error:', errorLog);

  // Store error in Firestore for analysis
  admin.firestore()
    .collection('errorLogs')
    .add(errorLog)
    .catch(err => console.error('Error logging to Firestore:', err));

  // Map error types to appropriate Firebase error codes
  if (error instanceof RateLimitError) {
    return new functions.https.HttpsError(
      'resource-exhausted',
      'Rate limit exceeded. Please try again later.'
    );
  }

  if (error instanceof ValidationError) {
    return new functions.https.HttpsError(
      'invalid-argument',
      error.message
    );
  }

  // Default error handling
  return new functions.https.HttpsError(
    'internal',
    'An unexpected error occurred.'
  );
}

// Performance monitoring wrapper
export function withPerformanceMonitoring<T>(
  functionName: string,
  operation: () => Promise<T>
): Promise<T> {
  const startTime = Date.now();

  // Create performance log entry
  const perfLogRef = admin.firestore()
    .collection('performanceLogs')
    .doc();

  return operation()
    .then((result) => {
      const duration = Date.now() - startTime;
      
      // Log performance metrics to Firestore
      perfLogRef.set({
        functionName,
        duration,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        success: true
      }).catch(err => console.error('Error logging performance:', err));

      // Log to Cloud Functions logs
      console.log('Function performance:', {
        function: functionName,
        duration,
        success: true
      });

      return result;
    })
    .catch((error) => {
      const duration = Date.now() - startTime;

      // Log failed operation
      perfLogRef.set({
        functionName,
        duration,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        success: false,
        error: {
          name: error.name,
          message: error.message
        }
      }).catch(err => console.error('Error logging performance:', err));

      throw error;
    });
} 