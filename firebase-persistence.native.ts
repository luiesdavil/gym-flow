import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FirebaseAuth from 'firebase/auth';
import type {Dependencies,Persistence} from 'firebase/auth';
// React Native's conditional SDK export includes getReactNativePersistence.
const getPersistence=(FirebaseAuth as unknown as {getReactNativePersistence:(storage:typeof AsyncStorage)=>Persistence}).getReactNativePersistence;
export const authPersistence:Dependencies={persistence:getPersistence(AsyncStorage)};
