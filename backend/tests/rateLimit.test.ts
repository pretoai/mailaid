import { RateLimitService } from '../src/utils/rateLimit';
import { admin } from './setup';

describe('RateLimitService', () => {
  let rateLimitService: RateLimitService;
  const userId = 'test-user';
  const operation = 'test-operation';

  beforeEach(() => {
    rateLimitService = new RateLimitService();
  });

  describe('checkRateLimit', () => {
    it('allows requests within the limit', async () => {
      const mockDoc = {
        exists: false,
        data: () => null,
      };

      const mockTransaction = {
        get: jest.fn().mockResolvedValue(mockDoc),
        set: jest.fn(),
        update: jest.fn(),
      };

      admin.firestore().runTransaction = jest.fn().mockImplementation(
        (callback) => callback(mockTransaction)
      );

      const result = await rateLimitService.checkRateLimit(userId, operation);
      expect(result).toBe(false); // false means not rate limited
      expect(mockTransaction.set).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          userId,
          operation,
          count: 1,
          windowStart: expect.any(Number),
        })
      );
    });

    it('blocks requests over the limit', async () => {
      const mockDoc = {
        exists: true,
        data: () => ({
          count: 100,
          windowStart: Date.now(),
        }),
      };

      const mockTransaction = {
        get: jest.fn().mockResolvedValue(mockDoc),
        set: jest.fn(),
        update: jest.fn(),
      };

      admin.firestore().runTransaction = jest.fn().mockImplementation(
        (callback) => callback(mockTransaction)
      );

      const result = await rateLimitService.checkRateLimit(userId, operation);
      expect(result).toBe(true); // true means rate limited
    });
  });

  describe('getRateLimitStatus', () => {
    it('returns current rate limit status', async () => {
      const now = Date.now();
      const mockDoc = {
        exists: true,
        data: () => ({
          count: 5,
          windowStart: now,
        }),
      };

      admin.firestore().collection = jest.fn().mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue(mockDoc),
        }),
      });

      const status = await rateLimitService.getRateLimitStatus(userId, operation);
      expect(status).toEqual({
        remainingRequests: 95,
        resetTime: now + 3600000,
        isLimited: false,
      });
    });

    it('returns max requests when no rate limit exists', async () => {
      const mockDoc = {
        exists: false,
        data: () => null,
      };

      admin.firestore().collection = jest.fn().mockReturnValue({
        doc: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue(mockDoc),
        }),
      });

      const status = await rateLimitService.getRateLimitStatus(userId, operation);
      expect(status.remainingRequests).toBe(100);
      expect(status.isLimited).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('deletes expired rate limits', async () => {
      const mockDocs = [
        {
          ref: { id: 'expired1' },
        },
        {
          ref: { id: 'expired2' },
        },
      ];

      const mockBatch = {
        delete: jest.fn(),
        commit: jest.fn(),
      };

      admin.firestore().collection = jest.fn().mockReturnValue({
        where: jest.fn().mockReturnValue({
          get: jest.fn().mockResolvedValue({ docs: mockDocs }),
        }),
      });

      admin.firestore().batch = jest.fn().mockReturnValue(mockBatch);

      await rateLimitService.cleanup();
      expect(mockBatch.delete).toHaveBeenCalledTimes(2);
      expect(mockBatch.commit).toHaveBeenCalled();
    });
  });
}); 