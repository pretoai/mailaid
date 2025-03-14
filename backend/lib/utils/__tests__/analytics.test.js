"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const analytics_1 = require("../analytics");
const firestore_1 = require("firebase/firestore");
// Mock Firestore
jest.mock('firebase/firestore');
describe('Analytics Utility', () => {
    let mockFirestore;
    beforeEach(() => {
        mockFirestore = {
            collection: jest.fn(),
        };
        firestore_1.collection.mockReturnValue({});
        firestore_1.query.mockReturnValue({});
        firestore_1.getDocs.mockResolvedValue({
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
            const result = await (0, analytics_1.getPerformanceAnalytics)('testFunction', new Date(), new Date());
            expect(result).toEqual({
                averageDuration: 150,
                successRate: 0.5,
                percentile95: 200,
            });
        });
        it('handles empty results', async () => {
            firestore_1.getDocs.mockResolvedValue({ docs: [] });
            const result = await (0, analytics_1.getPerformanceAnalytics)('testFunction', new Date(), new Date());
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
            const result = (0, analytics_1.calculatePercentile)(values, 95);
            expect(result).toBe(10);
        });
        it('handles empty array', () => {
            const result = (0, analytics_1.calculatePercentile)([], 95);
            expect(result).toBe(0);
        });
    });
    describe('cleanupOldLogs', () => {
        it('deletes old logs', async () => {
            const oldDate = new Date();
            oldDate.setDate(oldDate.getDate() - 31);
            firestore_1.getDocs.mockResolvedValue({
                docs: [
                    {
                        ref: { delete: jest.fn() },
                        data: () => ({
                            timestamp: oldDate,
                        }),
                    },
                ],
            });
            await (0, analytics_1.cleanupOldLogs)(30);
            expect(firestore_1.deleteDoc).toHaveBeenCalled();
        });
        it('keeps recent logs', async () => {
            const recentDate = new Date();
            firestore_1.getDocs.mockResolvedValue({
                docs: [
                    {
                        ref: { delete: jest.fn() },
                        data: () => ({
                            timestamp: recentDate,
                        }),
                    },
                ],
            });
            await (0, analytics_1.cleanupOldLogs)(30);
            expect(firestore_1.deleteDoc).not.toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=analytics.test.js.map