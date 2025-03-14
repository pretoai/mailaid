import { onCall } from 'firebase-functions/v2/https';
import { db } from '../firebase';
import { getRuntimeOptions } from '../config';

interface UserSettings {
  notifications: {
    email: boolean;
    push: boolean;
  };
  analytics: {
    enabled: boolean;
    shareData: boolean;
  };
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: string;
  };
}

interface UpdateSettingsRequest {
  userId: string;
  settings: UserSettings;
}

export const userManagementFunctions = {
  getProfile: onCall(getRuntimeOptions('default'), async (request) => {
    const { userId } = request.data;
    
    if (!userId) {
      throw new Error('Missing required parameter: userId');
    }

    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      throw new Error('User not found');
    }

    return userDoc.data();
  }),

  updateSettings: onCall<UpdateSettingsRequest>(getRuntimeOptions('default'), async (request) => {
    const { userId, settings } = request.data;
    
    if (!userId || !settings) {
      throw new Error('Missing required parameters: userId or settings');
    }

    await db.collection('users').doc(userId).update({
      settings,
      updatedAt: new Date()
    });

    return { success: true };
  }),

  deleteAccount: onCall(getRuntimeOptions('default'), async (request) => {
    const { userId } = request.data;
    
    if (!userId) {
      throw new Error('Missing required parameter: userId');
    }

    await db.collection('users').doc(userId).delete();
    return { success: true };
  })
}; 