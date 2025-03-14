import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { handleError } from '../utils/errorHandling';
import { getRuntimeOptions } from '../config';

interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  preferences?: {
    emailFrequency?: 'realtime' | 'daily' | 'weekly';
    notifications?: boolean;
    theme?: 'light' | 'dark' | 'system';
  };
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}

interface UserSettings {
  emailFrequency?: 'realtime' | 'daily' | 'weekly';
  notifications?: boolean;
  theme?: 'light' | 'dark' | 'system';
}

export const userFunctions = {
  // Get user profile
  getProfile: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        const userDoc = await admin
          .firestore()
          .collection('users')
          .doc(context.auth.uid)
          .get();

        if (!userDoc.exists) {
          throw new functions.https.HttpsError(
            'not-found',
            'User profile not found'
          );
        }

        return userDoc.data() as UserProfile;
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Update user settings
  updateSettings: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data: UserSettings, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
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
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Delete user account
  deleteAccount: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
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
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Create new user profile on signup
  onCreate: functions.auth.user().onCreate(async (user) => {
    try {
      const userProfile: UserProfile = {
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
    } catch (error) {
      console.error('Error creating user profile:', error);
      return null;
    }
  })
}; 