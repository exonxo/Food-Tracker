import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.exonxo.foodtracker",
  appName: "Food Tracker",
  webDir: "dist",
  android: {
    backgroundColor: "#000000"
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_icon",
      iconColor: "#FFFFFF"
    }
  }
};

export default config;
