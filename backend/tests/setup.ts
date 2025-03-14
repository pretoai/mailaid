import * as admin from 'firebase-admin';
const functionsTest = require('firebase-functions-test');

// Initialize Firebase Test Environment
const testEnv = functionsTest({
  projectId: 'mailaid-test',
});

// Initialize Admin SDK for tests
admin.initializeApp({
  projectId: 'mailaid-test',
});

// Test utilities
export const createTestUser = async (uid: string, data: any = {}) => {
  await admin.firestore().collection('users').doc(uid).set({
    email: `${uid}@test.com`,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    ...data
  });
  return testEnv.auth.makeUserRecord({ uid });
};

export const clearTestData = async () => {
  const collections = ['users', 'emailAnalysis', 'errorLogs', 'performanceLogs', 'rateLimits'];
  for (const collection of collections) {
    const snapshot = await admin.firestore().collection(collection).get();
    const batch = admin.firestore().batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }
};

// Mock Cloud Functions context
export const createTestContext = (auth?: any) => ({
  auth: auth || { uid: 'test-user' }
});

// Cleanup function to be called after tests
export const cleanup = async () => {
  await clearTestData();
  testEnv.cleanup();
};

export { testEnv, admin };

// Mock Firebase Admin SDK
jest.mock('firebase-admin', () => ({
  initializeApp: jest.fn(),
  firestore: jest.fn(() => ({
    collection: jest.fn(() => ({
      where: jest.fn(() => ({
        where: jest.fn(() => ({
          orderBy: jest.fn(() => ({
            get: jest.fn(),
          })),
          get: jest.fn(),
        })),
      })),
      doc: jest.fn(() => ({
        get: jest.fn(),
        set: jest.fn(),
      })),
    })),
    batch: jest.fn(() => ({
      delete: jest.fn(),
      commit: jest.fn(),
    })),
    runTransaction: jest.fn(),
  })),
  FieldValue: {
    serverTimestamp: jest.fn(),
    increment: jest.fn(),
  },
}));

// Reset all mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
}); 