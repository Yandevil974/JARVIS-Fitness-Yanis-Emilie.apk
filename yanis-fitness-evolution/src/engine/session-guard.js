// Chrono fiable écran éteint : calcule les échéances que le service Android doit
// signaler. Fonctions pures, testées sans téléphone.
import { clockMarks } from "./voice-coach.js";
const MAX_AHEAD = 4 * 3600 * 1000;
function endText(meta = {}) {
  if (meta.type === "rest") return "C'est reparti.";
  if (/tirements/i.test(meta.name || "")) return "Étirements terminés.";
  if (meta.type === "warmup") return "Échauffement terminé.";
  return "Protocole terminé.";
}
/** Heures de fin de chaque étape restante, avec l'annonce correspondante. */
export function timerCues(t, { marks = false, now = Date.now() } = {}) {
  if (!t || t.paused || t.done || !Array.isArray(t.steps) || !Number.isFinite(t.deadline)) return [];
  const cues = [];
  let at = t.deadline;
  for (let i = t.index; i < t.steps.length && at - t.deadline <= MAX_AHEAD; i += 1) {
    const next = t.steps[i + 1];
    // Les rappels du chrono : dits seulement, sans bip ni vibration.
    if (marks) for (const [s, text] of clockMarks(t.steps[i].seconds ?? Infinity)) if (at - s * 1000 > now) cues.push({ at: Math.round(at - s * 1000), text, soft: true });
    cues.push({ at: Math.round(at), text: next ? next.name : endText(t.meta) });
    if (next) at += next.seconds * 1000;
  }
  return cues;
}
/** Change seulement quand le service doit être mis à jour. */
export function timerSignature(t, voice = false, rate = 1) {
  if (!timerCues(t).length) return "";
  return [t.id, t.index, Math.round(t.deadline), t.steps.length, voice ? rate : "muet"].join("|");
}
export const IDLE_LIMIT = 10 * 60 * 1000;
/** Écran allumé pendant un chrono, ou une séance touchée depuis moins de dix minutes. */
export function shouldStayAwake({ timer, workout, lastTouch, now = Date.now() }) {
  if (timer && !timer.paused && !timer.done) return true;
  return !!workout && now - lastTouch < IDLE_LIMIT;
}
