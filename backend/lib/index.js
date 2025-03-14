"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knowledge = exports.search = exports.users = exports.analyzeEmail = void 0;
const app_1 = require("firebase-admin/app");
const emailAnalysis_1 = require("./functions/emailAnalysis");
const knowledgeBase_1 = require("./functions/knowledgeBase");
const searchOperations_1 = require("./functions/searchOperations");
const userManagement_1 = require("./functions/userManagement");
// Initialize Firebase Admin
(0, app_1.initializeApp)();
// Export functions
exports.analyzeEmail = emailAnalysis_1.emailAnalysis;
exports.users = userManagement_1.userFunctions;
exports.search = searchOperations_1.searchFunctions;
exports.knowledge = knowledgeBase_1.knowledgeFunctions;
//# sourceMappingURL=index.js.map