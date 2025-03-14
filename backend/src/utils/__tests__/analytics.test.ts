import { getPerformanceAnalytics, calculatePercentile, cleanupOldLogs } from '../analytics';
import { Firestore, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';

// Mock Firestore
jest.mock('firebase/firestore');

describe('Analytics Utility', () => {
  let mockFirestore: jest.Mocked<Firestore>;

  beforeEach(() => {
    mockFirestore = {
      collection: jest.fn(),
    } as unknown as jest.Mocked<Firestore>;

    (collection as jest.Mock).mockReturnValue({});
    (query as jest.Mock).mockReturnValue({});
    (getDocs as jest.Mock).mockResolvedValue({
      docs: [
        {
          data: () => ({
            duration: 100,
            success: true,
            timestamp: new Date(),
          }),
        },
        {
          data: () => ({
            duration: 200,
            success: false,
            timestamp: new Date(),
          }),
        },
      ],
    });
  });

  describe('getPerformanceAnalytics', () => {
    it('calculates performance metrics correctly', async () => {
      const result = await getPerformanceAnalytics('testFunction', new Date(), new Date());
      
      expect(result).toEqual({
        averageDuration: 150,
        successRate: 0.5,
        percentile95: 200,
      });
    });

    it('handles empty results', async () => {
      (getDocs as jest.Mock).mockResolvedValue({ docs: [] });
      
      const result = await getPerformanceAnalytics('testFunction', new Date(), new Date());
      
      expect(result).toEqual({
        averageDuration: 0,
        successRate: 0,
        percentile95: 0,
      });
    });
  });

  describe('calculatePercentile', () => {
    it('calculates percentile correctly', () => {
      const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = calculatePercentile(values, 95);
      expect(result).toBe(10);
    });

    it('handles empty array', () => {
      const result = calculatePercentile([], 95);
      expect(result).toBe(0);
    });
  });

  describe('cleanupOldLogs', () => {
    it('deletes old logs', async () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 31);
      
      (getDocs as jest.Mock).mockResolvedValue({
        docs: [
          {
            ref: { delete: jest.fn() },
            data: () => ({
              timestamp: oldDate,
            }),
          },
        ],
      });

      await cleanupOldLogs(30);
      
      expect(deleteDoc).toHaveBeenCalled();
    });

    it('keeps recent logs', async () => {
      const recentDate = new Date();
      
      (getDocs as jest.Mock).mockResolvedValue({
        docs: [
          {
            ref: { delete: jest.fn() },
            data: () => ({
              timestamp: recentDate,
            }),
          },
        ],
      });

      await cleanupOldLogs(30);
      
      expect(deleteDoc).not.toHaveBeenCalled();
    });
  });
}); 