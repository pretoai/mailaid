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
exports.BackupService = void 0;
const admin = __importStar(require("firebase-admin"));
const config_1 = require("../config");
class BackupService {
    constructor() {
        this.db = admin.firestore();
        this.bucket = config_1.config.storage.bucketName;
    }
    /**
     * Create a backup of specified Firestore collections
     */
    async createBackup(collections = ['users', 'emailAnalysis', 'performanceLogs']) {
        const backupId = `backup-${Date.now()}`;
        const metadata = {
            timestamp: admin.firestore.Timestamp.now(),
            collections,
            status: 'pending'
        };
        try {
            // Create backup metadata
            await this.db.collection('backups').doc(backupId).set(metadata);
            // Export collections to storage bucket
            for (const collection of collections) {
                const snapshot = await this.db.collection(collection).get();
                const data = snapshot.docs.map(doc => ({
                    id: doc.id,
                    data: doc.data()
                }));
                const storage = admin.storage().bucket(this.bucket);
                const file = storage.file(`backups/${backupId}/${collection}.json`);
                await file.save(JSON.stringify(data), {
                    contentType: 'application/json',
                    metadata: {
                        backupId,
                        collection,
                        timestamp: metadata.timestamp.toDate().toISOString()
                    }
                });
            }
            // Update backup status
            await this.db.collection('backups').doc(backupId).update({
                status: 'completed'
            });
            return backupId;
        }
        catch (error) {
            // Log error and update backup status
            console.error('Backup failed:', error);
            await this.db.collection('backups').doc(backupId).update({
                status: 'failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }
    /**
     * Restore data from a backup
     */
    async restoreFromBackup(backupId) {
        const backupRef = this.db.collection('backups').doc(backupId);
        const backup = await backupRef.get();
        if (!backup.exists) {
            throw new Error(`Backup ${backupId} not found`);
        }
        const metadata = backup.data();
        if (metadata.status !== 'completed') {
            throw new Error(`Backup ${backupId} is not ready for restore (status: ${metadata.status})`);
        }
        const storage = admin.storage().bucket(this.bucket);
        // Restore each collection
        for (const collection of metadata.collections) {
            const file = storage.file(`backups/${backupId}/${collection}.json`);
            const [exists] = await file.exists();
            if (!exists) {
                throw new Error(`Backup file for collection ${collection} not found`);
            }
            const [content] = await file.download();
            const data = JSON.parse(content.toString());
            // Use batched writes for atomic operations
            const batches = [];
            let batch = this.db.batch();
            let operationCount = 0;
            for (const item of data) {
                if (operationCount >= 500) { // Firestore batch limit
                    batches.push(batch);
                    batch = this.db.batch();
                    operationCount = 0;
                }
                const docRef = this.db.collection(collection).doc(item.id);
                batch.set(docRef, item.data);
                operationCount++;
            }
            if (operationCount > 0) {
                batches.push(batch);
            }
            // Commit all batches
            await Promise.all(batches.map(b => b.commit()));
        }
    }
    /**
     * List available backups
     */
    async listBackups(limit = 10) {
        const snapshot = await this.db
            .collection('backups')
            .orderBy('timestamp', 'desc')
            .limit(limit)
            .get();
        return snapshot.docs.map(doc => doc.data());
    }
    /**
     * Clean up old backups
     */
    async cleanupOldBackups(retentionDays = config_1.config.logging.retentionDays) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
        const snapshot = await this.db
            .collection('backups')
            .where('timestamp', '<', admin.firestore.Timestamp.fromDate(cutoffDate))
            .get();
        const storage = admin.storage().bucket(this.bucket);
        const batch = this.db.batch();
        for (const doc of snapshot.docs) {
            const metadata = doc.data();
            // Delete backup files from storage
            for (const collection of metadata.collections) {
                const file = storage.file(`backups/${doc.id}/${collection}.json`);
                try {
                    await file.delete();
                }
                catch (error) {
                    console.warn(`Failed to delete backup file: ${file.name}`, error);
                }
            }
            // Mark backup for deletion
            batch.delete(doc.ref);
        }
        await batch.commit();
    }
}
exports.BackupService = BackupService;
//# sourceMappingURL=backup.js.map