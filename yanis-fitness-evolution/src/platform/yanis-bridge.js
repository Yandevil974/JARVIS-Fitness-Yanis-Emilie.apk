// Côté Android du pont avec YANIS : publication du résumé et réception des commandes.
import { registerPlugin } from "@capacitor/core";
import { isAndroid, AndroidApp } from "./native.js";
import { parseCommand } from "../engine/yanis-bridge.js";

const Bridge = registerPlugin("YanisBridge");
let lastPublished = "";
export async function publishSummary(summary) {
  if (!isAndroid()) return false;
  const stable = JSON.stringify({ ...summary, at: 0 });
  if (stable === lastPublished) return true;
  try {
    await Bridge.publish({ json: JSON.stringify(summary) });
    lastPublished = stable;
    return true;
  } catch (e) {
    return false;
  }
}
// Appelle handler(commande) pour chaque lien yanisfit://cmd/... reçu, au lancement
// comme quand l'application est déjà ouverte. Renvoie une fonction d'arrêt.
export async function watchYanisCommands(handler) {
  if (!isAndroid()) return () => {};
  let last = { url: "", at: 0 };
  const take = (url) => {
    if (!url) return;
    const now = Date.now();
    if (url === last.url && now - last.at < 3000) return;
    last = { url, at: now };
    const cmd = parseCommand(url);
    if (cmd) handler(cmd);
  };
  let handle;
  try {
    handle = await AndroidApp.addListener("appUrlOpen", (e) => take(e?.url));
    const launch = await AndroidApp.getLaunchUrl();
    take(launch?.url);
  } catch (e) {}
  return () => {
    try { handle?.remove(); } catch (e) {}
  };
}
