import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin only if no apps exist
const app = getApps().length === 0 ? initializeApp() : getApps()[0];

// Initialize Firestore
export const db = getFirestore(app); 