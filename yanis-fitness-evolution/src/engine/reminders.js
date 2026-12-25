// Rappels Android programmés à l'avance : ils partent même appli fermée ou
// téléphone redémarré. Liste calculée depuis le planning, sans rien inventer.
import { REMINDER_LABELS, reminderDate } from "./daily-brief.js";
import { forceRevalState } from "./force.js";
export const REMINDER_LEAD = 30 * 60000;
const HORIZON = 21 * 86400000,
  MAX = 60;
/** Identifiant entier stable, exigé par Android. */
export function reminderId(key) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return ((h >>> 0) % 2000000000) + 1;
}
export function plannedReminders(p, now = Date.now()) {
  if (!p) return [];
  const list = [];
  const add = (key, at, title, body) => {
    if (Number.isFinite(at) && at > now + 5000 && at <= now + HORIZON)
      list.push({ id: reminderId(`${p.id}|${key}`), key, at, title, body });
  };
  for (const s of p.plan?.sessions || []) {
    if (s.status !== "planned") continue;
    const time = /^\d{2}:\d{2}$/.test(s.time || "") ? s.time : "18:00";
    add(
      `seance-${s.id}`,
      Date.parse(`${s.date}T${time}:00`) - REMINDER_LEAD,
      "Votre séance dans 30 minutes",
      `${s.name || "Séance"} à ${time.replace(":", " h ")}.`,
    );
  }
  for (const [key, label] of Object.entries(REMINDER_LABELS)) {
    const due = reminderDate(p, key);
    if (due) add(`suivi-${key}-${due}`, Date.parse(`${due}T09:00:00`), "À prévoir aujourd’hui", `${label}.`);
  }
  const force = forceRevalState(p);
  if (force.done && force.next)
    add(`force-${force.next}`, Date.parse(`${force.next}T09:00:00`), "Bilan de force", "C’est le moment de refaire votre bilan 1RM.");
  return list.sort((a, b) => a.at - b.at).slice(0, MAX);
}
