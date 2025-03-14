import { HttpsError } from 'firebase-functions/v2/https';
import { onCall } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { BackupService } from '../utils/backup';
import { handleError } from '../utils/errorHandling';
import { getRuntimeOptions } from '../config';

const backupService = new BackupService();

export const backupFunctions = {
  // Scheduled backup
  scheduledBackup: onSchedule({
    schedule: 'every 24 hours',
    ...getRuntimeOptions('backup')
  }, async (event) => {
    try {
      await backupService.createBackup();
    } catch (error) {
      console.error('Scheduled backup failed:', error);
      throw handleError(error as Error);
    }
  }),

  // Manual backup
  createBackup: onCall(
    getRuntimeOptions('backup'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const isAdmin = request.auth.token.admin === true;
        if (!isAdmin) {
          throw new HttpsError(
            'permission-denied',
            'Admin access required'
          );
        }

        const collections = request.data?.collections || undefined;
        return await backupService.createBackup(collections);
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  ),

  // List backups
  listBackups: onCall(
    getRuntimeOptions('default'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const isAdmin = request.auth.token.admin === true;
        if (!isAdmin) {
          throw new HttpsError(
            'permission-denied',
            'Admin access required'
          );
        }

        const limit = request.data?.limit || 10;
        return await backupService.listBackups(limit);
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  ),

  // Restore from backup
  restoreFromBackup: onCall(
    getRuntimeOptions('restore'),
    async (request) => {
      if (!request.auth) {
        throw new HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const isAdmin = request.auth.token.admin === true;
        if (!isAdmin) {
          throw new HttpsError(
            'permission-denied',
            'Admin access required'
          );
        }

        if (!request.data?.backupId) {
          throw new HttpsError(
            'invalid-argument',
            'Backup ID is required'
          );
        }

        await backupService.restoreFromBackup(request.data.backupId);
        return { success: true };
      } catch (error) {
        throw handleError(error as Error);
      }
    }
  ),

  // Cleanup old backups
  cleanupOldBackups: onSchedule({
    schedule: 'every 168 hours', // Weekly
    ...getRuntimeOptions('default')
  }, async (event) => {
    try {
      await backupService.cleanupOldBackups();
    } catch (error) {
      console.error('Backup cleanup failed:', error);
      throw handleError(error as Error);
    }
  })
}; 