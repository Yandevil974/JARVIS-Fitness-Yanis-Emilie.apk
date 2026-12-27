// Guidage vocal de séance, porté de la 1.5.0 : file d'annonce anti-répétition
// (clés + anti-throttle 1,2 s pour les annonces non prioritaires), intro
// d'exercice, validation de série, compte à rebours de récupération, fin de
// repos, rappel de tempo — tout est déduit de la séance, jamais inventé.

import { coachingFor } from "../data/exercise-videos.js";
import { numberLabel } from "./utils.js";

// Tempo "3111" / "3x11" (x = explosif) : [excentrique, bas, concentrique, haut].
export function parseTempo(value) {
  const m = String(value ?? "")
    .trim()
    .match(/^([0-9xX])\s*([0-9xX])\s*([0-9xX])\s*([0-9xX])$/);
  if (!m) return null;
  const v = (x) => (/[xX]/.test(x) ? "explosif" : Number(x));
  const eccentric = v(m[1]),
    bottom = v(m[2]),
    concentric = v(m[3]),
    top = v(m[4]);
  const total = [eccentric, bottom, concentric, top]
    .map((x) => (typeof x === "number" ? x : 0.5))
    .reduce((a, b) => a + b, 0);
  return { eccentric, bottom, concentric, top, total };
}
export function tempoCueSentence(value) {
  const o = parseTempo(value);
  if (!o) return null;
  const phrase = (c, u) =>
      c === "explosif"
        ? `${u} explosif`
        : c === 0
          ? null
          : `${u} ${c} seconde${c > 1 ? "s" : ""}`,
    parts = [
      phrase(o.eccentric, "Descente en"),
      o.bottom && o.bottom !== 0
        ? `pause ${o.bottom} seconde${o.bottom > 1 ? "s" : ""} en bas`
        : null,
      phrase(o.concentric, "montée en"),
      o.top && o.top !== 0
        ? `contraction ${o.top} seconde${o.top > 1 ? "s" : ""} en haut`
        : null,
    ].filter(Boolean);
  return parts.length ? parts.join(", ") + "." : null;
}
// Le chrono parle comme une horloge : 1 minute, 30, 15, puis 5, 4, 3, 2, 1, et le départ.
export const CLOCK_MARKS = [
  [60, "Une minute."],
  [30, "Trente secondes."],
  [15, "Quinze secondes."],
  [5, "5"],
  [4, "4"],
  [3, "3"],
  [2, "2"],
  [1, "1"],
];
/** Annonces utiles pour une étape de cette durée : pas de « une minute » au tout début d'une minute. */
export const clockMarks = (stepSeconds) =>
  CLOCK_MARKS.filter(([s]) => (s > 5 ? stepSeconds >= s + 5 : stepSeconds > s + 2));
/**
 * Repère vocal factuel : seules les séries réellement enregistrées, avec une
 * unité déjà filtrée par l'appelant, sont citées. Les agrégats importés ne
 * sont pas transformés en prétendue série individuelle.
 */
export function previousPerformanceCue(previous, unit) {
  const sets = (previous?.sets || []).filter(
    (set) => set.completed && !set.legacyAggregate && (set.count || 1) === 1,
  );
  const set = sets.at(-1);
  if (!set) return null;
  const weight =
      set.weight == null || set.weight === "" ? null : Number(set.weight),
    reps = set.reps == null || set.reps === "" ? null : Number(set.reps),
    hasWeight = weight != null && Number.isFinite(weight) && weight >= 0,
    hasReps = reps != null && Number.isFinite(reps) && reps > 0;
  if (!hasWeight && !hasReps) return null;
  const performance = hasWeight
    ? `${numberLabel(weight)} ${unit === "kg/main" ? "kilos par haltère" : "kilos"}${hasReps ? ` pour ${numberLabel(reps)} répétitions` : ""}`
    : `${numberLabel(reps)} répétitions`;
  return {
    key: `previous-${previous.sessionId}`,
    text: `Votre repère précédent : ${performance}. Essayez d’égaler ce repère avec une exécution propre avant d’augmenter.`,
    priority: 1,
  };
}

export function exerciseIntroCue(
  exercise,
  row,
  { first = false, previous = null } = {},
) {
  if (!exercise) return null;
  const sets = row?.targetSets || exercise.defaultSets,
    scheme = row?.repScheme || exercise.repScheme,
    tempo = tempoCueSentence(row?.tempo || exercise.tempo),
    weight = row?.recommendation?.weight,
    coaching = coachingFor(exercise),
    parts = [
      first
        ? `On commence par ${exercise.name}.`
        : `Exercice suivant : ${exercise.name}.`,
      sets && scheme ? `${sets} séries de ${scheme} répétitions.` : null,
      weight != null
        ? `Charge suggérée : ${weight} kilos${exercise.unit === "kg/main" ? " par haltère" : ""}.`
        : null,
      previousPerformanceCue(previous, row?.unit || exercise.unit)?.text,
      coaching?.spoken,
      tempo,
    ].filter(Boolean);
  return {
    key: `exercise-${row?.exerciseId || exercise.id}-${first ? "first" : "next"}`,
    text: parts.join(" "),
    priority: 3,
  };
}
export function setCompleteCue(setNumber, totalSets, exercise, weight) {
  const parts = [
    `Série ${setNumber} sur ${totalSets}.`,
    weight != null ? `${weight} kilos.` : null,
    setNumber === totalSets
      ? "Dernière série, donnez tout ce qui reste de propre."
      : null,
  ].filter(Boolean);
  return {
    key: `set-${exercise?.id}-${setNumber}`,
    text: parts.join(" "),
    priority: 2,
  };
}
export function restOverCue(nextExerciseName) {
  return {
    key: "rest-over",
    text: nextExerciseName
      ? `Récupération terminée. Reprenez sur ${nextExerciseName}.`
      : "Récupération terminée. Série suivante.",
    priority: 3,
  };
}
export function tempoReminderCue(exercise, rowTempo) {
  const t = parseTempo(rowTempo || exercise?.tempo);
  if (!t) return null;
  const lines = [];
  if (typeof t.eccentric === "number" && t.eccentric >= 3)
    lines.push("Contrôlez la descente, ne lâchez pas la charge.");
  if (typeof t.top === "number" && t.top >= 1)
    lines.push("Serrez fort en haut.");
  if (typeof t.bottom === "number" && t.bottom >= 1)
    lines.push("Marquez la pause en bas, sans rebond.");
  return lines.length
    ? { key: `cue-${exercise?.id}`, text: lines.join(" "), priority: 1 }
    : null;
}
/** Consigne technique complète, répétable à la demande pendant la séance. */
export function techniqueCue(exercise, rowTempo) {
  const coaching = coachingFor(exercise),
    reminder = tempoReminderCue(exercise, rowTempo),
    text = [coaching?.spoken, reminder?.text].filter(Boolean).join(" ");
  return text ? { key: `technique-${exercise?.id}`, text, priority: 3 } : null;
}
// Annonce de tous les minuteurs. Le mémo rend chaque phrase unique.
export const newTimerMemo = () => ({ spoken: {}, index: null, done: false });
export function timerStepAnnouncement(t, memo = newTimerMemo()) {
  const m = { spoken: { ...memo.spoken }, index: memo.index, done: memo.done };
  if (!t) return { text: null, memo: newTimerMemo() };
  if (t.done) {
    if (m.done) return { text: null, memo: m };
    m.done = true;
    const type = t.meta?.type,
      name = t.meta?.name || "";
    return {
      text:
        type === "rest"
          ? "C'est reparti."
          : /tirements/i.test(name)
            ? "Étirements terminés. Bonne récupération."
            : type === "warmup"
              ? "Échauffement terminé. Tu peux commencer."
              : "Terminé. Bravo.",
      memo: m,
    };
  }
  if (t.paused) return { text: null, memo: m };
  const index = t.index ?? 0;
  if (m.index !== index) {
    const first = m.index === null;
    m.index = index;
    m.spoken = {};
    if (!first) {
      const step = t.steps?.[index],
        stepName = step?.name || "";
      return {
        text:
          step?.kind === "rest" || step?.type === "rest"
            ? "Récupération."
            : stepName
              ? `Au suivant : ${stepName}.`
              : "Étape suivante.",
        memo: m,
      };
    }
  }
  const secs = Math.ceil(t.remaining ?? 0),
    mark = clockMarks(t.steps?.[index]?.seconds ?? Infinity).find(([s]) => s === secs);
  if (!mark || m.spoken[secs]) return { text: null, memo: m };
  m.spoken[secs] = true;
  return { text: mark[1], memo: m };
}
// File d'annonce : chaque clé n'est parlée qu'une fois ; les annonces de
// priorité < 3 sont limitées à une toutes les 1,2 s (anti-brouhaha).
export function createAnnouncer(speakFn) {
  const spoken = new Set();
  let lastAt = 0;
  return {
    say(cue, { enabled = true, force = false } = {}) {
      if (!cue || !enabled) return false;
      const { key, text, priority = 1 } = cue;
      if (!force && spoken.has(key)) return false;
      const now = Date.now();
      if (!force && priority < 3 && now - lastAt < 1200) return false;
      spoken.add(key);
      lastAt = now;
      speakFn(text);
      return true;
    },
    reset(prefix) {
      if (!prefix) {
        spoken.clear();
        return;
      }
      for (const k of [...spoken]) if (k.startsWith(prefix)) spoken.delete(k);
    },
    has: (key) => spoken.has(key),
  };
}
