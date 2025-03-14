import { testEnv, createTestUser, createTestContext, cleanup } from './setup';
import { emailAnalysis } from '../src/functions/emailAnalysis';
import { ProcessedEmail } from '../src/types';

describe('Email Analysis Functions', () => {
  const testUser = { uid: 'test-user-1' };
  const testEmail: ProcessedEmail = {
    content: 'Please review the project proposal by Friday. Important meeting with client next week.',
    metadata: {
      id: 'test-email-1',
      subject: 'Project Review Request',
      from: 'sender@example.com',
      to: ['recipient@example.com'],
      date: new Date().toISOString()
    }
  };

  beforeEach(async () => {
    await createTestUser(testUser.uid);
  });

  afterEach(async () => {
    await cleanup();
  });

  describe('analyzeNewEmail', () => {
    it('should analyze email content and return results', async () => {
      const wrapped = testEnv.wrap(emailAnalysis.analyzeNewEmail);
      const result = await wrapped(testEmail, createTestContext(testUser));

      expect(result).toBeDefined();
      expect(result.emailId).toBe(testEmail.metadata.id);
      expect(result.userId).toBe(testUser.uid);
      expect(result.entities).toBeInstanceOf(Array);
      expect(result.topics).toBeInstanceOf(Array);
      expect(result.sentiment).toBeDefined();
      expect(result.actionItems).toBeInstanceOf(Array);
    });

    it('should enforce rate limits', async () => {
      const wrapped = testEnv.wrap(emailAnalysis.analyzeNewEmail);
      const context = createTestContext(testUser);

      // Make multiple requests to trigger rate limit
      const requests = Array(105).fill(testEmail);
      
      await expect(async () => {
        for (const request of requests) {
          await wrapped(request, context);
        }
      }).rejects.toThrow('Rate limit exceeded');
    });

    it('should validate input data', async () => {
      const wrapped = testEnv.wrap(emailAnalysis.analyzeNewEmail);
      const invalidEmail = { content: '', metadata: { id: '' } };

      await expect(
        wrapped(invalidEmail, createTestContext(testUser))
      ).rejects.toThrow('Invalid email data');
    });
  });

  describe('batchAnalyze', () => {
    it('should analyze multiple emails', async () => {
      const wrapped = testEnv.wrap(emailAnalysis.batchAnalyze);
      const emails = [testEmail, { ...testEmail, metadata: { ...testEmail.metadata, id: 'test-email-2' } }];

      const result = await wrapped({ emails }, createTestContext(testUser));

      expect(result).toHaveLength(2);
      expect(result[0].emailId).toBe(emails[0].metadata.id);
      expect(result[1].emailId).toBe(emails[1].metadata.id);
    });

    it('should handle empty input', async () => {
      const wrapped = testEnv.wrap(emailAnalysis.batchAnalyze);

      await expect(
        wrapped({ emails: [] }, createTestContext(testUser))
      ).rejects.toThrow('Invalid input');
    });
  });

  describe('getRateLimit', () => {
    it('should return rate limit status', async () => {
      const wrapped = testEnv.wrap(emailAnalysis.getRateLimit);
      const result = await wrapped({}, createTestContext(testUser));

      expect(result).toHaveProperty('remainingRequests');
      expect(result).toHaveProperty('resetTime');
      expect(result).toHaveProperty('isLimited');
    });
  });
}); 