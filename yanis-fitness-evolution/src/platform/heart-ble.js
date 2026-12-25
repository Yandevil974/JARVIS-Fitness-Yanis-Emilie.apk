import { BleClient, numberToUUID } from "@capacitor-community/bluetooth-le";
import { Capacitor } from "@capacitor/core";
import { parseHeartRateMeasurement } from "../engine/wearable.js";
const HEART = numberToUUID(0x180d),
  MEASURE = numberToUUID(0x2a37),
  BATTERY = numberToUUID(0x180f),
  LEVEL = numberToUUID(0x2a19);
export const nativeBluetooth = () => Capacitor.getPlatform() === "android";
async function ready() {
  await BleClient.initialize({ androidNeverForLocation: true });
  if (!(await BleClient.isEnabled())) {
    await BleClient.requestEnable();
    if (!(await BleClient.isEnabled())) throw new Error("Activez le Bluetooth, puis réessayez.");
  }
}
/** Fenêtre de recherche Android, limitée aux capteurs cardio standards. */
export async function pickHeartSensor() {
  try {
    await ready();
    await BleClient.setDisplayStrings({
      scanning: "Recherche de votre ceinture…",
      cancel: "Annuler",
      availableDevices: "Capteurs trouvés",
      noDeviceFound: "Aucun capteur trouvé. Portez la ceinture, électrodes humides.",
    });
    // Android 11 et avant : la recherche Bluetooth exige la localisation allumée.
    const located = await BleClient.isLocationEnabled().catch(() => true);
    if (!located && /Android (?:[4-9]|10|11)\b/.test(navigator.userAgent))
      throw new Error("Sur cette version d’Android, allumez la localisation le temps de trouver la ceinture. Yanis Fitness n’utilise pas votre position.");
    return await BleClient.requestDevice({ services: [HEART], optionalServices: [BATTERY] });
  } catch (e) {
    const text = String(e?.message || e);
    if (/cancel/i.test(text)) throw new Error("Recherche annulée.");
    if (/no device/i.test(text)) throw new Error("Aucun capteur trouvé. Portez la ceinture, électrodes humides, puis réessayez.");
    if (/permission|denied/i.test(text)) throw new Error("Autorisez « Appareils à proximité » pour Yanis Fitness dans les réglages Android, puis réessayez.");
    throw e;
  }
}
export async function openHeartSensor(device, onSample, onGone) {
  await ready();
  let closed = false;
  await BleClient.connect(device.deviceId, () => {
    if (!closed) onGone?.();
  }, { timeout: 15000 });
  try {
    await BleClient.startNotifications(device.deviceId, HEART, MEASURE, (view) => {
      try {
        onSample?.({ ...parseHeartRateMeasurement(view), at: Date.now() });
      } catch (e) {}
    });
  } catch (e) {
    closed = true;
    await BleClient.disconnect(device.deviceId).catch(() => {});
    throw new Error(`${device.name || "Cet appareil"} ne diffuse pas le cardio Bluetooth standard.`);
  }
  let battery = null;
  try {
    battery = (await BleClient.read(device.deviceId, BATTERY, LEVEL)).getUint8(0);
  } catch (e) {}
  return {
    name: device.name || "Capteur cardio",
    id: device.deviceId,
    battery,
    async stop() {
      closed = true;
      await BleClient.stopNotifications(device.deviceId, HEART, MEASURE).catch(() => {});
      await BleClient.disconnect(device.deviceId).catch(() => {});
    },
  };
}
