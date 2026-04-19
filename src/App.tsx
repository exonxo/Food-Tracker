import { useEffect, useState } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { TabBar, type Tab } from "./components/TabBar";
import { Toast } from "./components/Toast";
import { TodayScreen } from "./screens/TodayScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { SummaryScreen } from "./screens/SummaryScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { useStore } from "./store/useStore";
import { cancelDaily, initNotifications, scheduleDaily } from "./lib/notifications";

export default function App() {
  const [tab, setTab] = useState<Tab>("today");
  const hydrated = useStore((s) => s.hydrated);
  const notificationsEnabled = useStore((s) => s.notificationsEnabled);
  const notificationTime = useStore((s) => s.notificationTime);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
      StatusBar.setBackgroundColor({ color: "#000000" }).catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let disposed = false;
    (async () => {
      const ok = await initNotifications();
      if (disposed || !ok) return;
      if (notificationsEnabled) await scheduleDaily(notificationTime);
      else await cancelDaily();
    })();
    return () => {
      disposed = true;
    };
    // Re-run when settings change so reschedule happens on resume as well.
  }, [hydrated, notificationsEnabled, notificationTime]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const sub = CapacitorApp.addListener("appStateChange", ({ isActive }) => {
      if (isActive && useStore.getState().notificationsEnabled) {
        void scheduleDaily(useStore.getState().notificationTime);
      }
    });
    return () => {
      sub.then((handle) => handle.remove());
    };
  }, []);

  if (!hydrated) {
    return <div className="boot" aria-hidden />;
  }

  return (
    <div className="app">
      <main className="app__main">
        {tab === "today" && <TodayScreen />}
        {tab === "history" && <HistoryScreen />}
        {tab === "summary" && <SummaryScreen />}
        {tab === "settings" && <SettingsScreen />}
      </main>
      <TabBar active={tab} onChange={setTab} />
      <Toast />
    </div>
  );
}
