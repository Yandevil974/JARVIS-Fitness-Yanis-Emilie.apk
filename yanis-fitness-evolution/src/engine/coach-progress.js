// Débriefing de fin de séance et projection en fourchette, lus par YANIS. Rien n'est inventé : sans assez de séances, on le dit.
import { estimate1RM } from "./fitness.js";
import { exerciseById } from "../data/library.js";
import { FORCE_TESTS } from "./force.js";

const DAY = 86400000;
const stamp = (d) => Date.parse(`${d}T12:00:00Z`);
const kilos = (n) => String(Math.round(n * 2) / 2).replace(".", ",");
const done = (s) => ["completed", "partial"].includes(s.status);

/** Meilleure marque estimée par séance, pour chaque exercice chargé. Les essais de 1RM sont à part. */
function marks(p, date) {
  const out = new Map();
  for (const s of [...(p.sessions || [])].filter((s) => done(s) && s.date <= date).sort((a, b) => a.date.localeCompare(b.date))) {
    const here = new Map();
    for (const e of s.exercises || []) {
      const ex = exerciseById(e.exerciseId);
      if (!ex || ex.bodyweight || ex.timed || e.rm) continue;
      for (const set of e.sets || []) {
        const v = set.completed ? estimate1RM(set.weight, set.reps) : null;
        if (!v) continue;
        const key = `${ex.id}|${set.unit || e.unit}`;
        here.set(key, { key, name: ex.name, unit: set.unit || e.unit, value: Math.max(v, here.get(key)?.value || 0) });
      }
    }
    for (const m of here.values()) {
      if (!out.has(m.key)) out.set(m.key, []);
      out.get(m.key).push({ date: s.date, session: s.id, value: m.value, name: m.name, unit: m.unit });
    }
  }
  return out;
}

/** Le débriefing de la séance du jour : records, ce qui stagne, une seule chose à changer. */
export function debrief(p, date) {
  const session = [...(p.sessions || [])].reverse().find((s) => s.date === date && done(s) && s.exercises?.length);
  if (!session) return null;
  const sets = session.exercises.reduce((n, e) => n + (e.sets || []).filter((s) => s.completed).length, 0);
  if (!sets) return null;
  const records = [], stuck = [];
  for (const rows of marks(p, date).values()) {
    const i = rows.findIndex((r) => r.session === session.id);
    if (i < 1) continue;
    const before = Math.max(...rows.slice(0, i).map((r) => r.value));
    if (rows[i].value > before + 0.01) records.push(`${rows[i].name}, ${kilos(rows[i].value)} kilos estimés`);
    else if (i >= 3 && Math.max(...rows.slice(i - 2, i + 1).map((r) => r.value)) <= Math.max(...rows.slice(0, i - 2).map((r) => r.value))) stuck.push(rows[i].name);
  }
  const short = session.exercises.find((e) => e.targetSets && (e.sets || []).filter((s) => s.completed).length < e.targetSets);
  const change = stuck.length ? `sur ${stuck[0]}, essaie une répétition de plus par série avant d'ajouter du poids`
    : short ? `termine toutes les séries de ${exerciseById(short.exerciseId)?.name || "chaque exercice"}`
      : "garde la même technique et vise une répétition de plus sur ton premier exercice";
  return [
    `Débriefing : ${sets} séries faites.`,
    records.length ? `Record${records.length > 1 ? "s" : ""} : ${records.slice(0, 3).join(" ; ")}.` : "Pas de record cette fois.",
    stuck.length ? `Ça stagne sur ${stuck.slice(0, 2).join(" et ")}.` : "",
    `Une seule chose pour la prochaine fois : ${change}.`,
  ].filter(Boolean).join(" ");
}

const month = (t, now) => new Date(t).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC", ...(new Date(t).getUTCFullYear() !== new Date(now).getUTCFullYear() ? { year: "numeric" } : {}) });

/** « 100 kilos entre mars et mai » : seulement avec au moins 6 séances sur 6 semaines et une vraie progression. */
export function projection(p, date) {
  const now = stamp(date), names = new Set(FORCE_TESTS.map((f) => f.exerciseName)), lines = [];
  let followed = false;
  for (const all of marks(p, date).values()) {
    const rows = all.filter((r) => now - stamp(r.date) <= 120 * DAY);
    const last = rows.at(-1);
    if (!last || last.unit !== "kg" || !names.has(last.name)) continue;
    if (rows.length < 6 || stamp(last.date) - stamp(rows[0].date) < 42 * DAY || now - stamp(last.date) > 28 * DAY) continue;
    followed = true;
    const x = rows.map((r) => (stamp(r.date) - now) / DAY), y = rows.map((r) => r.value);
    const mx = x.reduce((a, b) => a + b, 0) / x.length, my = y.reduce((a, b) => a + b, 0) / y.length;
    const slope = x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / x.reduce((a, v) => a + (v - mx) ** 2, 0);
    if (!(slope > 0.02)) continue;
    const fit = my - slope * mx, target = Math.floor((fit + 2.5) / 10) * 10 + 10, days = (target - fit) / slope;
    if (days / 0.6 > 270) continue;
    const from = month(now + (days / 1.25) * DAY, now), to = month(now + (days / 0.6) * DAY, now);
    lines.push(`${last.name} : ${target} kilos ${from === to ? `vers ${from}` : `entre ${from} et ${to}`}`);
  }
  if (lines.length) return `Si le rythme se maintient, c'est une estimation : ${lines.slice(0, 3).join(" ; ")}.`;
  return followed ? "Pas de progression assez nette pour annoncer une date." : "Pas encore assez de séances notées pour une projection : il en faut au moins 6 sur 6 semaines.";
}
