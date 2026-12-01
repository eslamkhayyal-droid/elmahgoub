import type { CapacitorConfig } from "@capacitor/cli";

// The app is server-rendered, so it cannot run from files bundled inside the APK
// (that produced a white screen). The Android app opens the live site instead;
// mobile-shell/ only holds the redirect and the offline page.
const SITE_HOST = "elmahgoubdairy.com";

const config: CapacitorConfig = {
  appId: "com.elmahgoub.dairy",
  appName: "المحجوب لمنتجات الألبان",
  webDir: "mobile-shell",
  server: {
    url: `https://${SITE_HOST}`,
    androidScheme: "https",
    allowNavigation: [SITE_HOST, `www.${SITE_HOST}`],
    errorPath: "offline.html",
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
