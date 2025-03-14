import * as functions from 'firebase-functions';
import { BackupService } from '../utils/backup';
import { handleError } from '../utils/errorHandling';

const backupService = new BackupService();

export const backup = {
  // Schedule daily backups
  scheduledBackup: functions.pubsub
    .schedule('every 24 hours')
    .onRun(async () => {
      try {
        await backupService.createBackup();
        return null;
      } catch (error) {
        console.error('Scheduled backup failed:', error);
        return null;
      }
    }),

  // Manual backup trigger
  createBackup: functions.https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'Authentication required'
      );
    }

    // Verify admin role
    const isAdmin = context.auth.token.admin === true;
    if (!isAdmin) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Admin privileges required'
      );
    }

    try {
      const collections = data.collections || undefined;
      const backupId = await backupService.createBackup(collections);
      return { backupId };
    } catch (error) {
      throw handleError(error as Error);
    }
  }),

  // List available backups
  listBackups: functions.https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'Authentication required'
      );
    }

    // Verify admin role
    const isAdmin = context.auth.token.admin === true;
    if (!isAdmin) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Admin privileges required'
      );
    }

    try {
      const limit = data.limit || 10;
      return await backupService.listBackups(limit);
    } catch (error) {
      throw handleError(error as Error);
    }
  }),

  // Restore from backup
  restore: functions.https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'Authentication required'
      );
    }

    // Verify admin role
    const isAdmin = context.auth.token.admin === true;
    if (!isAdmin) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Admin privileges required'
      );
    }

    if (!data.backupId) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Backup ID is required'
      );
    }

    try {
      await backupService.restoreFromBackup(data.backupId);
      return { success: true };
    } catch (error) {
      throw handleError(error as Error);
    }
  }),

  // Clean up old backups
  cleanup: functions.pubsub
    .schedule('every 168 hours') // Weekly
    .onRun(async () => {
      try {
        await backupService.cleanupOldBackups();
        return null;
      } catch (error) {
        console.error('Backup cleanup failed:', error);
        return null;
      }
    })
}; 