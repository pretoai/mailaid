import { FirebaseError } from 'firebase/app';

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function handleFirebaseError(error: unknown): ApiError {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/popup-closed-by-user':
        return new ApiError(
          'Sign-in window was closed. Please try again.',
          error.code,
          error
        );
      case 'auth/popup-blocked':
        return new ApiError(
          'Sign-in popup was blocked. Please allow popups for this site and try again.',
          error.code,
          error
        );
      case 'auth/unauthorized-domain':
        return new ApiError(
          'This domain is not authorized for OAuth operations.',
          error.code,
          error
        );
      case 'auth/network-request-failed':
        return new ApiError(
          'Network error occurred. Please check your internet connection.',
          error.code,
          error
        );
      default:
        return new ApiError(
          'An unexpected error occurred. Please try again.',
          error.code,
          error
        );
    }
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 'unknown', error);
  }

  return new ApiError('An unexpected error occurred', 'unknown');
}

export function isNetworkError(error: unknown): boolean {
  if (error instanceof FirebaseError) {
    return error.code === 'auth/network-request-failed';
  }
  return false;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
} 