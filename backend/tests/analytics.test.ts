import { getPerformanceAnalytics, cleanupOldLogs } from '../src/utils/analytics';
import * as admin from 'firebase-admin';

// Mock Firebase Admin
jest.mock('firebase-admin', () => ({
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
    })),
    batch: jest.fn(() => ({
      delete: jest.fn(),
      commit: jest.fn(),
    })),
  })),
}));

describe('Analytics Utility', () => {
  let mockFirestore: any;
  const startTime = new Date('2024-01-01');
  const endTime = new Date('2024-03-14');

  beforeEach(() => {
    mockFirestore = admin.firestore();
    const mockQuerySnapshot = {
      size: 2,
      forEach: jest.fn((callback) => {
        callback({
          data: () => ({
            duration: 100,
            success: true,
            timestamp: new Date(),
          }),
          ref: { delete: jest.fn() },
        });
        callback({
          data: () => ({
            duration: 200,
            success: false,
            timestamp: new Date(),
          }),
          ref: { delete: jest.fn() },
        });
      }),
    };

    // Setup mock responses
    const mockGet = jest.fn().mockResolvedValue(mockQuerySnapshot);
    const mockWhere = jest.fn().mockReturnThis();
    const mockCollection = jest.fn().mockReturnValue({
      where: mockWhere,
      orderBy: jest.fn().mockReturnThis(),
      get: mockGet,
    });

    mockFirestore.collection.mockReturnValue({
      where: mockWhere,
      orderBy: jest.fn().mockReturnThis(),
      get: mockGet,
    });
  });

  describe('getPerformanceAnalytics', () => {
    it('calculates performance metrics correctly', async () => {
      const result = await getPerformanceAnalytics('testFunction', startTime, endTime);
      
      expect(result).toEqual({
        averageDuration: 150,
        p95Duration: 200,
        successRate: 50,
        totalCalls: 2,
      });
    });

    it('handles empty results', async () => {
      const emptyQuerySnapshot = {
        size: 0,
        forEach: jest.fn(),
      };

      mockFirestore.collection().where().get.mockResolvedValueOnce(emptyQuerySnapshot);
      
      const result = await getPerformanceAnalytics('testFunction', startTime, endTime);
      
      expect(result).toEqual({
        averageDuration: 0,
        p95Duration: 0,
        successRate: 0,
        totalCalls: 0,
      });
    });
  });

  describe('cleanupOldLogs', () => {
    it('deletes old logs', async () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 31);
      
      const mockQuerySnapshot = {
        forEach: jest.fn((callback) => {
          callback({
            ref: { delete: jest.fn() },
            data: () => ({
              timestamp: oldDate,
            }),
          });
        }),
      };

      mockFirestore.collection().where().get.mockResolvedValueOnce(mockQuerySnapshot);
      
      await cleanupOldLogs(30);
      
      expect(mockFirestore.batch().delete).toHaveBeenCalled();
      expect(mockFirestore.batch().commit).toHaveBeenCalled();
    });

    it('keeps recent logs', async () => {
      const recentDate = new Date();
      
      const mockQuerySnapshot = {
        forEach: jest.fn((callback) => {
          callback({
            ref: { delete: jest.fn() },
            data: () => ({
              timestamp: recentDate,
            }),
          });
        }),
      };

      mockFirestore.collection().where().get.mockResolvedValueOnce(mockQuerySnapshot);
      
      await cleanupOldLogs(30);
      
      expect(mockFirestore.batch().commit).toHaveBeenCalled();
    });
  });
}); 