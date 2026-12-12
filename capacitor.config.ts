import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.appoio",
  appName: "Appoio",
  webDir: "dist",
  server: {
    androidScheme: "http",
    iosScheme: "http",
  },
  plugins: {
    Filesystem: {
      permissions: {
        android: [
          "READ_EXTERNAL_STORAGE",
          "WRITE_EXTERNAL_STORAGE",
        ],
      },
    },
  },
};

export default config;