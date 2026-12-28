import type {FirebaseOptions} from 'firebase/app';
import {gymflowFirebasePublic} from './firebase-public';

// The Firebase Web App configuration is public client metadata (never a service account key).
// The checked-in public config is the default; a complete env override is optional.
const projectId=process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
const apiKey=process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
const appId=process.env.EXPO_PUBLIC_FIREBASE_APP_ID;
const authDomain=process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN;
const emulator=process.env.EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_URL;
const localEmulator=emulator==='http://127.0.0.1:9099'||emulator==='http://localhost:9099';
export const authEmulatorUrl=localEmulator?emulator:null;
export const firebaseConfig:FirebaseOptions|null=localEmulator?{projectId:'demo-gymflow',apiKey:'demo-gymflow',appId:'demo-gymflow',authDomain:'demo-gymflow.firebaseapp.com'}:projectId&&apiKey&&appId&&authDomain?{projectId,apiKey,appId,authDomain}:gymflowFirebasePublic;
