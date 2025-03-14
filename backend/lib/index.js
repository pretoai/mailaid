"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.user = exports.search = exports.knowledge = exports.email = exports.backup = exports.healthCheck = void 0;
const backup_1 = require("./functions/backup");
const emailAnalysis_1 = require("./functions/emailAnalysis");
const knowledgeBase_1 = require("./functions/knowledgeBase");
const searchOperations_1 = require("./functions/searchOperations");
const userManagement_1 = require("./functions/userManagement");
const healthCheck_1 = require("./functions/healthCheck");
Object.defineProperty(exports, "healthCheck", { enumerable: true, get: function () { return healthCheck_1.healthCheck; } });
exports.backup = {
    create: backup_1.backupFunctions.createBackup,
    list: backup_1.backupFunctions.listBackups,
    restore: backup_1.backupFunctions.restoreFromBackup,
    scheduledBackup: backup_1.backupFunctions.scheduledBackup,
    cleanup: backup_1.backupFunctions.cleanupOldBackups
};
exports.email = {
    analyze: emailAnalysis_1.emailAnalysisFunctions.analyzeEmail,
    batchAnalyze: emailAnalysis_1.emailAnalysisFunctions.batchAnalyze
};
exports.knowledge = {
    upsert: knowledgeBase_1.knowledgeBaseFunctions.upsertEntry,
    search: knowledgeBase_1.knowledgeBaseFunctions.search,
    delete: knowledgeBase_1.knowledgeBaseFunctions.deleteEntry,
    get: knowledgeBase_1.knowledgeBaseFunctions.getEntry
};
exports.search = {
    emails: searchOperations_1.searchFunctions.searchEmails,
    suggestions: searchOperations_1.searchFunctions.getSuggestions
};
exports.user = {
    getProfile: userManagement_1.userManagementFunctions.getProfile,
    updateSettings: userManagement_1.userManagementFunctions.updateSettings,
    deleteAccount: userManagement_1.userManagementFunctions.deleteAccount
};
//# sourceMappingURL=index.js.map