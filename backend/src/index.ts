import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { initializeApp } from 'firebase-admin/app';
import { emailAnalysis } from './functions/emailAnalysis';
import { userManagement } from './functions/userManagement';
import { searchOperations } from './functions/searchOperations';
import { knowledgeBase } from './functions/knowledgeBase';
// Import the functions you need from the SDKs you need
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDAxEuMHGgmaOfoaeyYAmon5Tk1MGhGxqw",
  authDomain: "mailaid.firebaseapp.com",
  projectId: "mailaid",
  storageBucket: "mailaid.firebasestorage.app",
  messagingSenderId: "763270648513",
  appId: "1:763270648513:web:e6f0749922fb741e547a40",
  measurementId: "G-TY0XDY5L5L"
};

// Initialize Firebase
const app = admin.initializeApp(firebaseConfig);
// Export functions
export const analyzeEmail = emailAnalysis;
export const users = userManagement;
export const search = searchOperations;
export const knowledge = knowledgeBase; 