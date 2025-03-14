"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.backup = void 0;
const functions = __importStar(require("firebase-functions"));
const backup_1 = require("../utils/backup");
const errorHandling_1 = require("../utils/errorHandling");
const backupService = new backup_1.BackupService();
exports.backup = {
    // Schedule daily backups
    scheduledBackup: functions.pubsub
        .schedule('every 24 hours')
        .onRun(async () => {
        try {
            await backupService.createBackup();
            return null;
        }
        catch (error) {
            console.error('Scheduled backup failed:', error);
            return null;
        }
    }),
    // Manual backup trigger
    createBackup: functions.https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        // Verify admin role
        const isAdmin = context.auth.token.admin === true;
        if (!isAdmin) {
            throw new functions.https.HttpsError('permission-denied', 'Admin privileges required');
        }
        try {
            const collections = data.collections || undefined;
            const backupId = await backupService.createBackup(collections);
            return { backupId };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // List available backups
    listBackups: functions.https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        // Verify admin role
        const isAdmin = context.auth.token.admin === true;
        if (!isAdmin) {
            throw new functions.https.HttpsError('permission-denied', 'Admin privileges required');
        }
        try {
            const limit = data.limit || 10;
            return await backupService.listBackups(limit);
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Restore from backup
    restore: functions.https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        // Verify admin role
        const isAdmin = context.auth.token.admin === true;
        if (!isAdmin) {
            throw new functions.https.HttpsError('permission-denied', 'Admin privileges required');
        }
        if (!data.backupId) {
            throw new functions.https.HttpsError('invalid-argument', 'Backup ID is required');
        }
        try {
            await backupService.restoreFromBackup(data.backupId);
            return { success: true };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Clean up old backups
    cleanup: functions.pubsub
        .schedule('every 168 hours') // Weekly
        .onRun(async () => {
        try {
            await backupService.cleanupOldBackups();
            return null;
        }
        catch (error) {
            console.error('Backup cleanup failed:', error);
            return null;
        }
    })
};
//# sourceMappingURL=backup.js.map