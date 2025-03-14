"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userManagementFunctions = void 0;
const https_1 = require("firebase-functions/v2/https");
const firebase_1 = require("../firebase");
const config_1 = require("../config");
exports.userManagementFunctions = {
    getProfile: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        const { userId } = request.data;
        if (!userId) {
            throw new Error('Missing required parameter: userId');
        }
        const userDoc = await firebase_1.db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            throw new Error('User not found');
        }
        return userDoc.data();
    }),
    updateSettings: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        const { userId, settings } = request.data;
        if (!userId || !settings) {
            throw new Error('Missing required parameters: userId or settings');
        }
        await firebase_1.db.collection('users').doc(userId).update({
            settings,
            updatedAt: new Date()
        });
        return { success: true };
    }),
    deleteAccount: (0, https_1.onCall)((0, config_1.getRuntimeOptions)('default'), async (request) => {
        const { userId } = request.data;
        if (!userId) {
            throw new Error('Missing required parameter: userId');
        }
        await firebase_1.db.collection('users').doc(userId).delete();
        return { success: true };
    })
};
//# sourceMappingURL=userManagement.js.map