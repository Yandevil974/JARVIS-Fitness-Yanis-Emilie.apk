// Une séance validée n'est jamais verrouillée : on la rouvre, on enlève ce qui est faux, on la reprend ou on la refait.
import { exerciseById } from "../data/library.js";
import { isRm, saveRm } from "./rm-session.js";
import { completePlanned } from "./plan-memory.js";
import { num, numberLabel, addDays, today as now_ } from "./utils.js";

export const AUTO_NOTE = "Complétée après coup";
const made = (e) => (e.sets || []).filter((s) => s.completed);
const auto = (s) => String(s.note || "").startsWith(AUTO_NOTE);
export const isMissing = (s) => (s.exercises || []).some((e) => !e.unavailable && made(e).length < e.targetSets);
export const autoSets = (s) => (s.exercises || []).reduce((n, e) => n + made(e).filter(auto).length, 0);

/** Ce qui est prescrit au lancement, figé : une charge changée ensuite ne le réécrit pas. */
export function freezePrescription(w) {
  for (const e of w.exercises || []) if (!e.rx) e.rx = { sets: e.targetSets, low: e.repsLow ?? null, high: e.repsHigh ?? null, reps: e.repTargets?.length ? [...e.repTargets] : null, seconds: e.seconds ?? null, kg: num(e.targetLoad) };
  return w;
}
export function prescribed(e) {
  const r = e.rx || { sets: e.targetSets, low: e.repsLow, high: e.repsHigh, reps: e.repTargets, seconds: e.seconds, kg: num(e.targetLoad) };
  const reps = exerciseById(e.exerciseId)?.timed && r.seconds ? `${r.seconds} s` : r.reps?.length ? (new Set(r.reps).size === 1 ? r.reps[0] : r.reps.join("-")) : r.low && r.high && r.low !== r.high ? `${r.low} à ${r.high}` : r.low || r.high || "?";
  return `${r.sets} × ${reps}${r.kg > 0 ? ` à ${numberLabel(r.kg)} kg` : ""}`;
}
export function performed(e) {
  const rows = made(e), timed = exerciseById(e.exerciseId)?.timed;
  if (!rows.length) return "rien";
  const out = [];
  for (const s of rows) { const t = `${s.reps ?? "?"}${timed ? " s" : ""}${s.weight > 0 ? ` à ${numberLabel(s.weight)} kg` : ""}`, last = out.at(-1); if (last?.t === t) last.n++; else out.push({ t, n: 1 }); }
  return out.map((x) => (x.n > 1 ? `${x.n} × ${x.t}` : x.t)).join(", ");
}
/** Les séances faites, pour que YANIS retrouve prescrit et réalisé des jours après. */
export function sessionHistory(p, date = now_(), max = 12) {
  return [...(p.sessions || [])].filter((s) => s.exercises?.length && s.date > addDays(date, -45) && s.date <= date)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.finishedAt || 0) - (a.finishedAt || 0)).slice(0, max)
    .map((s) => ({ id: s.id, date: s.date, ...(s.startedOn && s.startedOn !== s.date ? { startedOn: s.startedOn } : {}), name: String(s.name || "Séance").slice(0, 60), status: s.status,
      ex: s.exercises.slice(0, 14).map((e) => ({ name: e.sourceName || exerciseById(e.exerciseId)?.name || "exercice", planned: prescribed(e), done: performed(e), ...(made(e).some(auto) ? { auto: made(e).filter(auto).length } : {}) })) }));
}

/** Enlève des séries d'une séance. `drop(exercice, rang)` dit ce qui part : "all", "auto" ou rien. */
export function clearSets(p, s, drop) {
  const gone = [], kept = [];
  s.exercises.forEach((e, i) => {
    const before = made(e).length, how = drop(e, i);
    if (how === "all") e.sets = []; else if (how === "auto") e.sets = e.sets.filter((x) => !auto(x));
    const n = before - made(e).length;
    if (n) { gone.push({ e, n }); delete e.coachAdvice; if (e.rx) e.targetSets = Math.max(made(e).length, e.rx.sets); }
    if (made(e).length) kept.push(e);
    if (n && isRm(e)) { p.forceTests = (p.forceTests || []).filter((x) => !(x.sessionId === s.id && x.baseKey === e.rm.lift)); if (made(e).length) saveRm(p, s, e); }
  });
  delete s.feelAsk; delete s.feelNext;
  return { gone, kept };
}

/** La séance redevient celle en cours, au premier exercice pas fini. Ses vraies séries restent. */
export function resumeSession(p, s, date = now_()) {
  const at = Date.now();
  s.resumeBack = { date: s.date, status: s.status, finishedAt: s.finishedAt ?? null, durationSec: s.durationSec ?? null, ids: s.exercises.flatMap((e) => made(e).map((x) => x.id)) };
  p.sessions = p.sessions.filter((x) => x.id !== s.id);
  s.startedOn ||= s.date;
  Object.assign(s, { date, status: "inProgress", startedAt: at, currentIndex: Math.max(0, s.exercises.findIndex((e) => !e.unavailable && made(e).length < e.targetSets)), warmupDone: s.date === date && !!s.warmupDone, cooldownDone: false });
  delete s.finishedAt; delete s.safetyStop; delete s.feelAsk; delete s.feelNext;
  s.durationSec = 0;
  p.workout = s;
  return s;
}
/** Quitter sans enregistrer une séance reprise : les séries d'avant la reprise reviennent dans l'historique. */
export function putBack(p, w) {
  const b = w.resumeBack;
  if (!b || !b.ids.length) return false;
  for (const e of w.exercises) e.sets = e.sets.filter((x) => b.ids.includes(x.id));
  Object.assign(w, { date: b.date, status: isMissing(w) ? "partial" : b.status, finishedAt: b.finishedAt || Date.now(), durationSec: b.durationSec });
  delete w.resumeBack;
  p.sessions.push(w);
  if (w.planId) completePlanned(p, w.planId, w.status, w.date);
  return true;
}
/** La dernière séance pas finie, à reprendre. */
export function unfinished(p, { date = null, fits = () => true } = {}, now = now_()) {
  return [...(p.sessions || [])].filter((s) => s.exercises?.length && isMissing(s) && (date ? s.date === date || s.startedOn === date : s.date > addDays(now, -7)) && s.date <= now && fits(s))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.finishedAt || 0) - (a.finishedAt || 0))[0] || null;
}
