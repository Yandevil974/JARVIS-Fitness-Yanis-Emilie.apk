import { LocalNotifications } from "@capacitor/local-notifications";
import { isAndroid } from "./native.js";
import { plannedReminders } from "../engine/reminders.js";
const CHANNEL = "rappels";
let state = "unknown",
  last = null,
  queue = Promise.resolve();
export const nativeReminderPermission = () => state;
async function channel() {
  await LocalNotifications.createChannel({
    id: CHANNEL,
    name: "Rappels de séance",
    description: "Séances prévues, bilans et mesures à faire.",
    importance: 4,
    visibility: 1,
    vibration: true,
  });
}
export async function refreshReminderPermission() {
  if (!isAndroid()) return state;
  try {
    state = (await LocalNotifications.checkPermissions()).display;
  } catch (e) {
    state = "denied";
  }
  return state;
}
export async function requestReminderPermission() {
  if (!isAndroid()) return "unsupported";
  try {
    state = (await LocalNotifications.requestPermissions()).display;
    if (state === "granted") await channel();
  } catch (e) {
    state = "denied";
  }
  return state;
}
/** Remplace tous les rappels programmés par ceux du planning actuel. */
export function syncReminders(p) {
  if (!isAndroid()) return queue;
  const wanted = p?.preferences?.notifications ? plannedReminders(p) : [];
  const signature = JSON.stringify(wanted);
  if (signature === last) return queue;
  last = signature;
  queue = queue
    .then(async () => {
      if ((await refreshReminderPermission()) !== "granted") {
        last = null;
        return;
      }
      await channel();
      const { notifications } = await LocalNotifications.getPending();
      if (notifications.length)
        await LocalNotifications.cancel({ notifications: notifications.map(({ id }) => ({ id })) });
      if (wanted.length)
        await LocalNotifications.schedule({
          notifications: wanted.map(({ id, at, title, body }) => ({
            id,
            title,
            body,
            channelId: CHANNEL,
            smallIcon: "ic_stat_chrono",
            schedule: { at: new Date(at), allowWhileIdle: true },
          })),
        });
    })
    .catch(() => {
      last = null;
    });
  return queue;
}
export async function testReminder() {
  if (!isAndroid() || (await refreshReminderPermission()) !== "granted") return false;
  try {
    await channel();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 2000000001,
          title: "Test réussi",
          body: "Vos rappels de séance arriveront ici, même appli fermée.",
          channelId: CHANNEL,
          smallIcon: "ic_stat_chrono",
          schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch (e) {
    return false;
  }
}
