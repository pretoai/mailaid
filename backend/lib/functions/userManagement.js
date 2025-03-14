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
exports.userFunctions = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const errorHandling_1 = require("../utils/errorHandling");
const config_1 = require("../config");
exports.userFunctions = {
    // Get user profile
    getProfile: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const userDoc = await admin
                .firestore()
                .collection('users')
                .doc(context.auth.uid)
                .get();
            if (!userDoc.exists) {
                throw new functions.https.HttpsError('not-found', 'User profile not found');
            }
            return userDoc.data();
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Update user settings
    updateSettings: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const userRef = admin
                .firestore()
                .collection('users')
                .doc(context.auth.uid);
            await userRef.update({
                preferences: data,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
            return { success: true };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Delete user account
    deleteAccount: functions
        .runWith((0, config_1.getRuntimeOptions)('default'))
        .https.onCall(async (data, context) => {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
        }
        try {
            const batch = admin.firestore().batch();
            const uid = context.auth.uid;
            // Delete user document
            batch.delete(admin.firestore().collection('users').doc(uid));
            // Delete user's email analysis data
            const analysisSnapshot = await admin
                .firestore()
                .collection('emailAnalysis')
                .where('userId', '==', uid)
                .get();
            analysisSnapshot.docs.forEach(doc => {
                batch.delete(doc.ref);
            });
            // Commit the batch
            await batch.commit();
            // Delete the user authentication
            await admin.auth().deleteUser(uid);
            return { success: true };
        }
        catch (error) {
            throw (0, errorHandling_1.handleError)(error);
        }
    }),
    // Create new user profile on signup
    onCreate: functions.auth.user().onCreate(async (user) => {
        try {
            const userProfile = {
                uid: user.uid,
                email: user.email || '',
                displayName: user.displayName || undefined,
                preferences: {
                    emailFrequency: 'realtime',
                    notifications: true,
                    theme: 'system'
                },
                createdAt: admin.firestore.Timestamp.now(),
                updatedAt: admin.firestore.Timestamp.now()
            };
            await admin
                .firestore()
                .collection('users')
                .doc(user.uid)
                .set(userProfile);
            return null;
        }
        catch (error) {
            console.error('Error creating user profile:', error);
            return null;
        }
    })
};
//# sourceMappingURL=userManagement.js.map