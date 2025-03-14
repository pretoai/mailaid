import { backupFunctions } from './functions/backup';
import { emailAnalysisFunctions } from './functions/emailAnalysis';
import { knowledgeBaseFunctions } from './functions/knowledgeBase';
import { searchFunctions } from './functions/searchOperations';
import { userManagementFunctions } from './functions/userManagement';
import { healthCheck } from './functions/healthCheck';

// Export all functions
export { healthCheck };

export const backup = {
  create: backupFunctions.createBackup,
  list: backupFunctions.listBackups,
  restore: backupFunctions.restoreFromBackup,
  scheduledBackup: backupFunctions.scheduledBackup,
  cleanup: backupFunctions.cleanupOldBackups
};

export const email = {
  analyze: emailAnalysisFunctions.analyzeEmail,
  batchAnalyze: emailAnalysisFunctions.batchAnalyze
};

export const knowledge = {
  upsert: knowledgeBaseFunctions.upsertEntry,
  search: knowledgeBaseFunctions.search,
  delete: knowledgeBaseFunctions.deleteEntry,
  get: knowledgeBaseFunctions.getEntry
};

export const search = {
  emails: searchFunctions.searchEmails,
  suggestions: searchFunctions.getSuggestions
};

export const user = {
  getProfile: userManagementFunctions.getProfile,
  updateSettings: userManagementFunctions.updateSettings,
  deleteAccount: userManagementFunctions.deleteAccount
}; 