// // src/lib/firebase.ts
// import { getApp, getApps, initializeApp } from 'firebase/app';
// import { Platform } from 'react-native';
// //import {getAuth,initializeAuth,getReactNativePersistence } from 'firebase/auth';
// // ✅ no '/react-native' subpath anymore
// import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';

// import AsyncStorage from '@react-native-async-storage/async-storage';

// const firebaseConfig = {
//   apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY!,
//   authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN!, // e.g. yourapp.firebaseapp.com
//   projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID!,
//   appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID!,
//   messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
// };

// export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// // IMPORTANT: on React Native, call initializeAuth *before* any getAuth()
// // to set persistence. On web, just use getAuth(app).
// export const auth =
//   Platform.OS === 'web'
//     ? getAuth(app)
//     : (() => {
//         try {
//           return initializeAuth(app, {
//             persistence: getReactNativePersistence(AsyncStorage),
//           });
//         } catch {
//           // if hot-reload already initialized auth, fall back to existing instance
//           return getAuth(app);
//         }
//       })();

// src/lib/firebase.ts
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as Auth from 'firebase/auth';           // grab the namespace
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID!,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID!,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const { initializeAuth, getAuth } = Auth;
// TS sometimes can’t see this export on RN; it’s present at runtime.
const getReactNativePersistence: (storage: any) => any =
  
  (Auth as any).getReactNativePersistence;

export const auth =
  Platform.OS === 'web'
    ? getAuth(app)
    : (() => {
        try {
          return initializeAuth(app, {
            persistence: getReactNativePersistence(AsyncStorage),
          });
        } catch {
          // hot-reload: already initialized
          return getAuth(app);
        }
      })();
