// Une seule connexion cardio pour toute l'appli : elle survit au changement de
// page et s'affiche pendant les chronos. Rien n'est inventé ni enregistré.
import { useSyncExternalStore } from "react";
import { connectWearable } from "./wearable.js";
import { nativeBluetooth, openHeartSensor, pickHeartSensor } from "../platform/heart-ble.js";
const IDLE = { status: "idle", name: "", battery: null, bpm: null, rr: [], at: 0 };
export const STALE_MS = 8000;
let state = IDLE,
  handle = null,
  session = 0;
const listeners = new Set();
function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useHeart = () => useSyncExternalStore(subscribe, () => state, () => IDLE);
/** Une mesure trop vieille ne doit jamais passer pour du direct. */
export const freshBpm = (s, now = Date.now()) =>
  s.status === "connected" && s.bpm && now - s.at < STALE_MS ? s.bpm : null;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function connectHeart(onLost) {
  await disconnectHeart();
  const mine = ++session;
  set({ ...IDLE, status: "connecting" });
  const sample = (s) => {
    if (mine === session) set({ bpm: s.bpm, rr: s.rr || [], at: s.at || Date.now() });
  };
  const lost = () => {
    if (mine !== session) return;
    session += 1;
    handle = null;
    set(IDLE);
    onLost?.();
  };
  try {
    if (nativeBluetooth()) {
      const device = await pickHeartSensor();
      const open = () => openHeartSensor(device, sample, dropped);
      // Ceinture hors de portée un instant : trois reprises avant d'abandonner.
      async function dropped() {
        for (let i = 0; i < 3 && mine === session; i += 1) {
          set({ status: "connecting", bpm: null });
          await wait(2000);
          if (mine !== session) return;
          try {
            handle = await open();
            if (mine === session) set({ status: "connected" });
            else await handle.stop();
            return;
          } catch (e) {}
        }
        lost();
      }
      handle = await open();
    } else handle = await connectWearable(sample, lost);
    if (mine !== session) {
      await handle?.stop?.();
      return null;
    }
    set({ status: "connected", name: handle.name, battery: handle.battery });
    return handle;
  } catch (e) {
    if (mine === session) {
      handle = null;
      set(IDLE);
    }
    throw e;
  }
}
export async function disconnectHeart() {
  session += 1;
  const old = handle;
  handle = null;
  set(IDLE);
  await old?.stop?.();
}
