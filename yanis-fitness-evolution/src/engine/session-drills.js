// Échauffement et étirements : les mêmes listes à l'écran et à la voix (YANIS).
import { RECOVERY_EXERCISES, exerciseById } from "../data/library.js";

export function cooldownStretches(session) {
  const muscles = new Set();
  for (const row of session?.exercises || []) {
    const ex = exerciseById(row.exerciseId);
    if (ex) for (const m of [ex.muscle, ...(ex.secondary || [])]) muscles.add(m);
  }
  const all = RECOVERY_EXERCISES.filter((e) => e.pattern === "stretch");
  const targeted = all.filter((e) => muscles.has(e.muscle));
  return (targeted.length ? targeted : all).slice(0, 8);
}

/** Déroulé guidé en cours, avec l'heure de fin de chaque étape : YANIS l'annonce, même appli en arrière-plan. */
export function liveDrill(p, at = Date.now()) {
  const t = p?.timer;
  if (!t || t.meta?.type === "rest" || !t.steps?.length || t.paused || t.done) return null;
  let end = t.deadline;
  const steps = t.steps.map((s, i) => {
    if (i > t.index) end += s.seconds * 1000;
    return {
      name: String(s.name || "").slice(0, 80),
      // Une séance de piscine compte jusqu'à 80 étapes : toutes partent, sans consigne longue.
      instruction: t.steps.length > 30 ? "" : String(s.instruction || "").replace(/<[^>]+>/g, "").slice(0, 220),
      ...(s.kind === "rest" ? { rest: true } : {}),
      seconds: s.seconds,
      endsAt: i < t.index ? 0 : end,
    };
  });
  return end <= at ? null : { id: t.id, title: String(t.meta.name || "Échauffement").slice(0, 60), steps: steps.slice(0, 150) };
}
