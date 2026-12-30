// Côté Android du pont avec YANIS : publication du résumé et réception des commandes.
import { registerPlugin } from "@capacitor/core";
import { isAndroid, AndroidApp } from "./native.js";
import { parseCommand } from "../engine/yanis-bridge.js";

const Bridge = registerPlugin("YanisBridge");
const lastPublished = {};
/** kind : "summary" (résumé du jour), "coach" (compte rendu du coach) ou "result" (dernière commande). */
export async function publishSummary(summary, kind = "summary") {
  if (!isAndroid()) return false;
  const stable = JSON.stringify({ ...summary, at: 0 });
  if (stable === lastPublished[kind]) return true;
  try {
    await Bridge.publish({ json: JSON.stringify(summary), kind });
    lastPublished[kind] = stable;
    return true;
  } catch (e) {
    return false;
  }
}
/** Ouvre YANIS prêt à écouter. Faux si YANIS n'est pas sur cet appareil. */
export async function openYanis() {
  if (!isAndroid()) return false;
  try { return !!(await Bridge.openYanis()).ok; } catch (e) { return false; }
}
/** Demande à YANIS de rejoindre la séance. Rend « present », « called », « quiet », « wait », « hidden », « absent »… */
export async function callYanis() {
  if (!isAndroid()) return "";
  try { return (await Bridge.callYanis()).state || ""; } catch (e) { return "error"; }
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
    if (!cmd) return;
    // Une même commande peut arriver par deux chemins : elle n'est faite qu'une fois.
    if (cmd.id) {
      if (seen.has(cmd.id)) return;
      seen.add(cmd.id);
    }
    handler(cmd);
  };
  const seen = new Set();
  // Commandes gardées pendant que l'appli était fermée ou derrière une autre.
  const drain = async () => {
    try { for (const url of (await Bridge.takePending()).urls || []) take(url); } catch (e) {}
  };
  let handle, direct, resumed;
  try {
    handle = await AndroidApp.addListener("appUrlOpen", (e) => take(e?.url));
    const launch = await AndroidApp.getLaunchUrl();
    take(launch?.url);
  } catch (e) {}
  try {
    direct = await Bridge.addListener("yanisCommand", (e) => take(e?.url));
    resumed = await AndroidApp.addListener("appStateChange", (e) => { if (e?.isActive) drain(); });
    await drain();
  } catch (e) {}
  return () => {
    for (const h of [handle, direct, resumed]) try { h?.remove(); } catch (e) {}
  };
}
