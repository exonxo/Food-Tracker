import { LocalNotifications } from "@capacitor/local-notifications";
import { Capacitor } from "@capacitor/core";
import { logMealByActionId } from "../store/useStore";

const DAILY_NOTIFICATION_ID = 1;
const ACTION_TYPE_ID = "MEAL_ACTIONS";

let initialised = false;

function parseTime(hhmm: string): { hour: number; minute: number } {
  const [h, m] = hhmm.split(":").map((n) => Number(n));
  return { hour: h || 21, minute: m || 0 };
}

export async function initNotifications(): Promise<boolean> {
  if (!Capacitor.isNativePlatform() || initialised) return initialised;

  const perm = await LocalNotifications.requestPermissions();
  if (perm.display !== "granted") return false;

  await LocalNotifications.registerActionTypes({
    types: [
      {
        id: ACTION_TYPE_ID,
        actions: [
          { id: "veg", title: "Veg" },
          { id: "chicken", title: "Chicken" },
          { id: "egg", title: "Egg" },
          { id: "beans", title: "Beans" }
        ]
      }
    ]
  });

  // Listener wakes the JS context on Android when an action button is tapped,
  // even if the app was not in the foreground.
  await LocalNotifications.addListener("localNotificationActionPerformed", (event) => {
    logMealByActionId(event.actionId);
  });

  initialised = true;
  return true;
}

export async function scheduleDaily(hhmm: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const { hour, minute } = parseTime(hhmm);

  await LocalNotifications.cancel({ notifications: [{ id: DAILY_NOTIFICATION_ID }] });
  await LocalNotifications.schedule({
    notifications: [
      {
        id: DAILY_NOTIFICATION_ID,
        title: "What did you eat today?",
        body: "Tap an option to log it.",
        actionTypeId: ACTION_TYPE_ID,
        schedule: {
          on: { hour, minute },
          allowWhileIdle: true
        },
        smallIcon: "ic_stat_icon"
      }
    ]
  });
}

export async function cancelDaily(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await LocalNotifications.cancel({ notifications: [{ id: DAILY_NOTIFICATION_ID }] });
}
