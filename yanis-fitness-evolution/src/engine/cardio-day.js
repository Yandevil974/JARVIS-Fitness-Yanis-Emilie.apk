// Cardio et piscine du jour : ce qui attend, son chrono, et son enregistrement sans rien saisir.
import { sourceDay, sourceExtra, sourceExtraSteps } from "./source-schedule.js";
import { actualActivity } from "./validation.js";
import { completePlanned } from "./plan-memory.js";
import { advanceTimer } from "./timer.js";
import { norm, today, uid } from "./utils.js";

export const saysCardio = (name) => /piscine|aqua|nage|natation|metcon|cardio|ellipt|hiit/.test(norm(name || ""));
const isCardio = (t) => !!t && !["rest", "warmup"].includes(t.meta?.type);

/** Le contenu exact de la séance, comme sur sa fiche. */
function content(p, event, date) {
  return event.sourceKind === "post-cardio" || event.contentLocked || event.scheduleModified || event.copiedFrom || event.source === "claude" ? event : { ...event, ...sourceExtra(p, sourceDay(p, event.date || date)) };
}
/** Cardio ou piscine prévu aujourd'hui, pas encore fait. */
export function waitingCardio(p, date = today()) {
  if (p.workout || isCardio(p.timer) || p.checkIns?.[date]?.painReported) return null;
  return (p.plan?.sessions || []).find((s) => s.date === date && s.status === "planned" && s.type !== "strength" && s.components?.length && sourceExtraSteps(p, content(p, s, date)).length) || null;
}
/** Le chrono de cette séance ; « la piscine » seule lance seulement cette partie. */
export function cardioTimer(p, event, name = "", date = today()) {
  const r = content(p, event, date), n = norm(name), pool = r.components.filter((c) => c.format === "pool" || c.key === "pool");
  const only = /piscine|aqua|nage|natation/.test(n) && !/metcon|ellipt|cardio/.test(n) && pool.length && pool.length < r.components.length;
  const parts = only ? pool : r.components;
  return { steps: sourceExtraSteps(p, { ...r, components: parts }), meta: { type: "source-combo", name: only ? pool.map((c) => c.name).join(" + ") : r.name, date, planId: event.id, eventDate: event.date, components: r.components, transitionSeconds: r.transitionSeconds || 0, sourcePrescription: r.sourcePrescription } };
}
/** Fini, mais pas encore dans l'historique. */
export function cardioDone(p) {
  const t = p.timer;
  return isCardio(t) && t.done && !p.activities?.some((a) => a.timerId === t.id) ? { id: t.id, name: String(t.meta.name || "Cardio").slice(0, 60), minutes: Math.max(1, Math.round(t.elapsed / 60)) } : null;
}
/** Enregistre le temps vraiment chronométré. Rien n'est inventé : ni distance, ni calories, ni ressenti. */
export function recordCardio(q, date = today()) {
  if (!isCardio(q.timer)) return null;
  const t = advanceTimer(q.timer), m = t.meta;
  if (q.activities.some((a) => a.timerId === t.id)) { q.timer = null; return null; }
  const base = { date, rpe: null, distance: null, rounds: null, calories: null, rest: null, note: "", timerId: t.id, planId: m.planId || null };
  const parts = m.components?.length ? m.components.map((c) => ({ c, sec: Math.round(t.segmentElapsed?.[c.key] || 0) })) : [{ c: { type: m.type, name: m.name, protocolId: m.protocolId, level: m.level }, sec: Math.round(t.elapsed) }];
  const kept = parts.filter((x) => x.sec >= 30);
  if (!kept.length) return { error: "Moins de trente secondes chronométrées : rien à enregistrer." };
  const type = (x) => (["cardio", "swim", "aqua", "hiit", "recovery", "rest"].includes(x) ? x : "cardio");
  const rows = kept.map(({ c, sec }) => actualActivity({ ...base, id: uid(), type: type(c.type), name: c.name, durationSec: sec, protocolId: c.protocolId || null, level: c.level ?? null, format: c.format, combinationId: t.id, source: "source-combo-confirmed" }));
  q.activities.push(...rows);
  const all = t.done && kept.length === parts.length;
  if (m.planId) {
    completePlanned(q, m.planId, all ? "completed" : "partial", date);
    const s = q.plan?.sessions.find((x) => x.id === m.planId);
    if (s) { s.completionReportedOnly = false; s.actualActivityIds = rows.map((a) => a.id); }
  }
  q.timer = null;
  return { name: m.name, minutes: Math.round(kept.reduce((n, x) => n + x.sec, 0) / 60), all };
}
