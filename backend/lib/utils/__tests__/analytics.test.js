"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const analytics_1 = require("../analytics");
// Mock Firestore
const mockFirestore = {
    collection: jest.fn(),
    doc: jest.fn(),
    get: jest.fn(),
    delete: jest.fn()
};
jest.mock('firebase-admin/firestore', () => ({
    getFirestore: () => mockFirestore
}));
describe('Analytics Utils', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });
    describe('getPerformanceAnalytics', () => {
        it('should calculate performance metrics', async () => {
            const mockDocs = [
                { data: () => ({ duration: 100 }) },
                { data: () => ({ duration: 200 }) },
                { data: () => ({ duration: 300 }) }
            ];
            mockFirestore.collection.mockReturnValue({
                get: jest.fn().mockResolvedValue({ docs: mockDocs })
            });
            const result = await (0, analytics_1.getPerformanceAnalytics)('testFunction', new Date(Date.now() - 86400000), new Date());
            expect(result).toBeDefined();
            expect(mockFirestore.collection).toHaveBeenCalled();
        });
        it('should handle empty results', async () => {
            mockFirestore.collection.mockReturnValue({
                get: jest.fn().mockResolvedValue({ docs: [] })
            });
            const result = await (0, analytics_1.getPerformanceAnalytics)('testFunction', new Date(Date.now() - 86400000), new Date());
            expect(result.averageDuration).toBe(0);
        });
    });
    describe('cleanupOldLogs', () => {
        it('should delete old logs', async () => {
            const mockOldDocs = [
                { ref: { delete: jest.fn() }, data: () => ({ timestamp: new Date(2020, 0, 1) }) }
            ];
            mockFirestore.collection.mockReturnValue({
                get: jest.fn().mockResolvedValue({ docs: mockOldDocs })
            });
            await (0, analytics_1.cleanupOldLogs)();
            expect(mockOldDocs[0].ref.delete).toHaveBeenCalled();
        });
        it('should keep recent logs', async () => {
            const mockRecentDocs = [
                { ref: { delete: jest.fn() }, data: () => ({ timestamp: new Date() }) }
            ];
            mockFirestore.collection.mockReturnValue({
                get: jest.fn().mockResolvedValue({ docs: mockRecentDocs })
            });
            await (0, analytics_1.cleanupOldLogs)();
            expect(mockRecentDocs[0].ref.delete).not.toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=analytics.test.js.map