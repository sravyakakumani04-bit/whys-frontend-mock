// // apps-v0/whys-v0-mobile/app.config.ts
// import "dotenv/config";
// import { ConfigContext, ExpoConfig } from "expo/config";

// export default ({ config }: ConfigContext): ExpoConfig => ({
//   ...config,
//   name: "whys",
//   slug: "whys",
//   scheme: "whys",
//   owner: undefined,
//   version: "1.0.0",
//   orientation: "portrait",
//   icon: "./assets/icon.png",
//   splash: { image: "./assets/splash.png", resizeMode: "contain", backgroundColor: "#111827" },
//   updates: { fallbackToCacheTimeout: 0 },
//   assetBundlePatterns: ["**/*"],

//   ios: {
//     supportsTablet: true,
//     infoPlist: {
//       NSMicrophoneUsageDescription: "We use your microphone to record audio for transcription.",
//       /**
//        * DEV ONLY (if your backend is plain http:// on a LAN IP):
//        * Remove this for production, or use HTTPS (recommended).
//        */
//       // NSAppTransportSecurity: { NSAllowsArbitraryLoads: true },
//     },
//   },

//   android: {
//     adaptiveIcon: { foregroundImage: "./assets/adaptive-icon.png", backgroundColor: "#111827" },
//     permissions: ["RECORD_AUDIO"], // required for expo-av recording
//     // If you ever need cleartext HTTP on Android prod (not recommended):
//     // usesCleartextTraffic: true,
//   },

//   web: { bundler: "metro", favicon: "./assets/favicon.png" },

//   extra: {
//     apiUrl: process.env.WHYS_API_URL ?? "http://localhost:5000",
//   },
// });

// apps-v0/whys-v0-mobile/app.config.ts
import 'dotenv/config';
import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'whys',
  slug: 'whys',
  scheme: 'whys',                       // enables whys:// deep links
  owner: 'sravya_12',                   // <-- set to your Expo account
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  newArchEnabled: true,

  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#111827',
  },

  ios: {
    bundleIdentifier: 'com.whys.app',   // <-- pick your real bundle ID
    supportsTablet: true,
    infoPlist: {
      NSMicrophoneUsageDescription: 'We use your microphone to record audio for transcription.',
      UIBackgroundModes: ['audio'],
    },
  },

  android: {
    package: 'com.whys.app',            // <-- pick your real package name
    edgeToEdgeEnabled: true,
    adaptiveIcon: { foregroundImage: './assets/adaptive-icon.png', backgroundColor: '#111827' },
    permissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.WAKE_LOCK',
      // If you truly need shared storage on Android 13+, prefer READ_MEDIA_AUDIO (not legacy READ/WRITE)
      // 'android.permission.READ_MEDIA_AUDIO',
    ],
  },

  web: { bundler: 'metro', favicon: './assets/favicon.png' },

  plugins: [
    ['expo-av', { microphonePermission: 'Allow this app to access your microphone to record audio.' }],
  ],

  extra: {
    // Prefer EXPO_PUBLIC_API_URL for runtime use; this value is embedded into the manifest either way
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? process.env.WHYS_API_URL ?? 'http://localhost:5000',
    eas: {
      projectId: 'af6559a0-9d55-44b5-bb0c-8c405856cd34', // <-- your EAS project ID
    },
  },
});
