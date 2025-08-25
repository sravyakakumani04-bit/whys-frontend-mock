// apps-v0/whys-v0-mobile/app.config.ts
import "dotenv/config";
import { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "whys",
  slug: "whys",
  scheme: "whys",
  owner: undefined,
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  splash: { image: "./assets/splash.png", resizeMode: "contain", backgroundColor: "#111827" },
  updates: { fallbackToCacheTimeout: 0 },
  assetBundlePatterns: ["**/*"],

  ios: {
    supportsTablet: true,
    infoPlist: {
      NSMicrophoneUsageDescription: "We use your microphone to record audio for transcription.",
      /**
       * DEV ONLY (if your backend is plain http:// on a LAN IP):
       * Remove this for production, or use HTTPS (recommended).
       */
      // NSAppTransportSecurity: { NSAllowsArbitraryLoads: true },
    },
  },

  android: {
    adaptiveIcon: { foregroundImage: "./assets/adaptive-icon.png", backgroundColor: "#111827" },
    permissions: ["RECORD_AUDIO"], // required for expo-av recording
    // If you ever need cleartext HTTP on Android prod (not recommended):
    // usesCleartextTraffic: true,
  },

  web: { bundler: "metro", favicon: "./assets/favicon.png" },

  extra: {
    apiUrl: process.env.WHYS_API_URL ?? "http://localhost:5000",
  },
});
