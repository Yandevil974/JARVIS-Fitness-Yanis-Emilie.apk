// Il a tout fait mais tout n'a pas été noté : YANIS complète la séance, avec les charges relues à voix haute.
import { exerciseById } from "../data/library.js";
import { isRm, saveRm } from "./rm-session.js";
import { completePlanned } from "./plan-memory.js";
import { num, uid, numberLabel, dateLabel, addDays } from "./utils.js";
import { findByWords } from "./coach-write.js";
import { AUTO_NOTE } from "./session-reopen.js";

const made = (e) => e.sets.filter((s) => s.completed);
const missing = (s) => (s.exercises || []).some((e) => made(e).length < e.targetSets);

/** La séance visée : celle en cours, sinon la dernière incomplète des sept derniers jours. */
export function sessionToComplete(p, { name = "", date = "" }, today) {
  const rm = /1 ?rm|bilan|test|max/i.test(name);
  const fits = (s) => s?.exercises?.length && missing(s) && (!rm || s.exercises.some(isRm)) && (!date || s.date === date);
  if (fits(p.workout)) return { session: p.workout, open: true };
  const session = [...(p.sessions || [])].filter((s) => fits(s) && s.date > addDays(today, -7) && s.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.finishedAt || 0) - (a.finishedAt || 0))[0];
  return session ? { session, open: false } : null;
}

/** Ajoute les séries manquantes. Pour un bilan 1RM, rien n'est inventé : il faut sa charge et ses répétitions. */
export function fillSession(s, said = [], now = Date.now()) {
  const ids = s.exercises.map((e) => e.exerciseId), over = new Map();
  for (const x of said) {
    const ex = findByWords({ equipment: [], plan: null }, String(x?.exercise || ""), ids);
    if (ex) over.set(ex.id, x);
  }
  const lines = [], left = [];
  for (const e of s.exercises) {
    const done = made(e), count = e.targetSets - done.length, ex = exerciseById(e.exerciseId), o = over.get(e.exerciseId);
    if (count <= 0 || !ex) continue;
    const free = ex.bodyweight || ex.timed, last = done.at(-1);
    const kgSaid = num(o?.kg), repsSaid = num(o?.reps);
    const kg = ex.timed ? null : kgSaid ?? (isRm(e) ? null : last?.weight ?? num(e.targetLoad));
    if ((isRm(e) && (kgSaid == null || repsSaid == null)) || (!free && !(kg > 0))) { left.push(ex.name); continue; }
    const n = isRm(e) ? 1 : count;
    let reps = 0;
    for (let i = 0; i < n; i++) {
      const at = done.length + i;
      reps = Math.round(repsSaid ?? (ex.timed ? e.seconds || 30 : e.repTargets?.length ? e.repTargets[at % e.repTargets.length] : last?.reps ?? e.repsLow));
      e.sets.push({ id: uid(), weight: kg, reps, rpe: null, rir: null, unit: e.unit, note: AUTO_NOTE, completed: true, createdAt: now + i });
    }
    // Bilan : un essai annoncé vaut le résultat du mouvement, les essais non faits ne sont pas créés.
    if (isRm(e)) e.targetSets = e.sets.length;
    lines.push(`${ex.name}, ${n} série${n > 1 ? "s" : ""} de ${reps}${ex.timed ? " secondes" : ""}${kg > 0 ? ` à ${numberLabel(kg)} kilos` : ""}`);
  }
  return { lines, left };
}

/** Applique sur le profil [q] ; rend le texte à dire. */
export function completeSession(q, cmd, today) {
  const found = sessionToComplete(q, cmd, today);
  if (!found) return { ok: false, text: "Je ne trouve aucune séance incomplète ces sept derniers jours." };
  const s = found.session, { lines, left } = fillSession(s, cmd.said);
  const who = `${s.name}${found.open ? "" : ` du ${dateLabel(s.date, { day: "numeric", month: "long" })}`}`;
  const ask = left.length ? ` Il me manque la charge${s.exercises.some(isRm) ? " et les répétitions" : ""} pour : ${left.join(", ")}.` : "";
  if (!lines.length) return { ok: false, text: `${who} : rien à noter sans toi.${ask}` };
  for (const e of s.exercises) if (isRm(e)) saveRm(q, s, e);
  if (!found.open) {
    s.status = missing(s) ? "partial" : "completed";
    if (s.planId) completePlanned(q, s.planId, s.status, s.date);
  }
  return { ok: true, text: `${who}. ${lines.join(" ; ")}.${ask}`, open: found.open };
}
