"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.backupFunctions = void 0;
const https_1 = require("firebase-functions/v2/https");
const https_2 = require("firebase-functions/v2/https");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const backup_1 = require("../utils/backup");
const errorHandling_1 = require("../utils/errorHandling");
const config_1 = require("../config");
const backupService = new backup_1.BackupService();
exports.backupFunctions = {
    // Scheduled backup
    scheduledBackup: (0, scheduler_1.onSchedule)(Object.assign({ schedule: 'every 24 hours' }, (0, config_1.getRuntimeOptions)('backup')), async (event) => {
        try {
            await backupService.createBackup();
        }
        catch (error) {
            console.error('Scheduled backup failed:', error);
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Manual backup
    createBackup: (0, https_2.onCall)((0, config_1.getRuntimeOptions)('backup'), async (request) => {
        var _a;
        if (!request.auth) {
            throw new https_1.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const isAdmin = request.auth.token.admin === true;
            if (!isAdmin) {
                throw new https_1.HttpsError('permission-denied', 'Admin access required');
            }
            const collections = ((_a = request.data) === null || _a === void 0 ? void 0 : _a.collections) || undefined;
            return await backupService.createBackup(collections);
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // List backups
    listBackups: (0, https_2.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        var _a;
        if (!request.auth) {
            throw new https_1.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const isAdmin = request.auth.token.admin === true;
            if (!isAdmin) {
                throw new https_1.HttpsError('permission-denied', 'Admin access required');
            }
            const limit = ((_a = request.data) === null || _a === void 0 ? void 0 : _a.limit) || 10;
            return await backupService.listBackups(limit);
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Restore from backup
    restoreFromBackup: (0, https_2.onCall)((0, config_1.getRuntimeOptions)('restore'), async (request) => {
        var _a;
        if (!request.auth) {
            throw new https_1.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const isAdmin = request.auth.token.admin === true;
            if (!isAdmin) {
                throw new https_1.HttpsError('permission-denied', 'Admin access required');
            }
            if (!((_a = request.data) === null || _a === void 0 ? void 0 : _a.backupId)) {
                throw new https_1.HttpsError('invalid-argument', 'Backup ID is required');
            }
            await backupService.restoreFromBackup(request.data.backupId);
            return { success: true };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Cleanup old backups
    cleanupOldBackups: (0, scheduler_1.onSchedule)(Object.assign({ schedule: 'every 168 hours' }, (0, config_1.getRuntimeOptions)('default')), async (event) => {
        try {
            await backupService.cleanupOldBackups();
        }
        catch (error) {
            console.error('Backup cleanup failed:', error);
            throw (0, errorHandling_1.handleError)(error);
        }
    })
};
//# sourceMappingURL=backup.js.map