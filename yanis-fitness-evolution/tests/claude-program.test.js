// Le programme fait par Claude : vérifié, installé après un oui, et l'ancien toujours récupérable.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newProfile, initialState, validateState } from "../src/store/model.js";
import { defaultCoachPlan, coachTimeline, currentBlock, reviewDates, shapeSession, validCoachPlan } from "../src/engine/coach-plan.js";
import { generatePlan, prepareWorkout } from "../src/engine/planner.js";
import { runCoach, coachReport } from "../src/engine/coach-voice.js";
import { parseCommand } from "../src/engine/yanis-bridge.js";
import { checkProgram, draftView, keptPlans, missingFor, programRequest, allowedExercises } from "../src/engine/claude-program.js";
import { generateMeals, nutritionTargets, avoidedFood, shoppingList } from "../src/engine/nutrition.js";
import { FOOD } from "../src/data/library.js";
import { addDays } from "../src/engine/utils.js";
import { answer } from "./fixtures-claude-program.mjs";

const D = "2026-12-26", cmd = (q) => parseCommand(`yanisfit://cmd/coach?id=abcd1&${q}`), enc = (o) => encodeURIComponent(JSON.stringify(o));
function profile(body = { age: 35, height: 178, weight: 82 }) {
  const p = newProfile("elite");
  Object.assign(p.user, body, { startDate: "2026-08-17" });
  p.plan = generatePlan(p, { source: "legacy", weeks: 52, startDate: "2026-08-17" });
  for (const s of p.plan.sessions) if (s.date < D) s.status = "completed";
  p.coachPlan = defaultCoachPlan("elite", "2026-12-25");
  return p;
}
const run = (p, q, date = D) => runCoach(p, cmd(q), date);
const planned = (p) => p.plan.sessions.filter((s) => s.status === "planned").map((s) => `${s.date} ${s.name}`);

test("ce qui manque est demandé : 1RM, corps, aliments ; les 1RM se notent à la voix", () => {
  const p = profile({});
  assert.deepEqual(missingFor(p, D).map((m) => m.key), ["rm", "body", "avoid"]);
  assert.match(run(p, "do=rm&lift=bench&kg=100").text, /Encore 2 mouvements/);
  assert.match(run(p, "do=rm&lift=squat&kg=120&reps=5").text, /1RM estimé à 140/);
  assert.match(run(p, "do=rm&lift=row&kg=90").text, /assez de 1RM/);
  assert.equal(run(p, "do=rm&lift=inconnu&kg=90").ok, false);
  assert.equal(run(p, "do=rm&lift=bench").ok, false);
  Object.assign(p.user, { age: 35, height: 178, weight: 82 });
  assert.match(run(p, "do=wish&avoid=rien").text, /aucun aliment à éviter/);
  assert.deepEqual(missingFor(p, D), []);
  assert.equal(coachReport(p, D).strength.length, 3);
});
test("la demande contient le but, les demandes, GB Performance et rien d'inutile", () => {
  const p = profile(), q = programRequest(p, D), json = JSON.stringify(q);
  assert.match(q.goal, /abdos et biceps/);
  assert.equal(q.start, "2026-12-28"); assert.equal(q.end, "2027-06-27"); assert.equal(q.weeks, 26);
  assert.equal(q.wishes.lightWeeks, false); assert.equal(q.wishes.legsIncluded, true);
  assert.match(q.originalProgram.name, /GB Performance/); assert.equal(q.originalProgram.methods.length, 13);
  assert.ok(q.mustCover.includes("Jambes") && q.exercises.Jambes.length > 10);
  assert.ok(json.length < 24000, String(json.length));
  assert.ok(!/photo|message|prothese|genou/i.test(json));
});
test("programme accepté : dates justes, sans semaine légère, toutes les zones, rien avant le oui", () => {
  const p = profile(), before = planned(p);
  const r = run(p, `do=program&json=${enc(answer())}`);
  assert.ok(r.ok, r.text);
  assert.match(r.text, /26 semaines, dès lundi 28 décembre/); assert.match(r.text, /semaine légère/); assert.match(r.text, /attend ton oui/);
  assert.deepEqual(planned(p), before);
  const v = draftView(p, p.coachPlan.draft.spec, D);
  assert.equal(v.end, "2027-06-27"); assert.ok(v.sets.every((s) => s.after > 0)); assert.ok(v.week.every((d) => d.minutes <= 83));
  assert.ok(run(p, "do=answer&target=program&yes=1").ok);
  assert.equal(p.plan.source, "claude");
  // La séance de ce week-end reste à faire, la suite est celle de Claude.
  assert.equal(p.plan.sessions[0].date, "2026-12-26");
  assert.ok(p.plan.sessions.filter((s) => s.date >= "2026-12-28").every((s) => s.source === "claude" && !s.deload));
  assert.equal(currentBlock(p, "2026-12-27"), null); assert.equal(currentBlock(p, "2026-12-28").name, "Construction");
  assert.equal(coachTimeline(p, "2027-07-30").at(-1).to, "2027-06-27");
  assert.deepEqual(reviewDates(p, "2027-07-30").slice(0, 2), ["2027-01-24", "2027-02-21"]);
  const s = p.plan.sessions.find((x) => x.date === "2026-12-28");
  assert.deepEqual(shapeSession(p, s, null).changes, [], "le coach ne rajoute rien à un programme complet");
  const w = prepareWorkout(p, p.plan.sessions.find((x) => x.date === "2027-01-01" && x.type === "strength"));
  assert.equal(w.exercises[0].blockIndex, w.exercises[1].blockIndex, "exercices enchaînés");
  assert.ok(validCoachPlan(p.coachPlan));
  const st = initialState(); st.profiles.elite = structuredClone(p);
  assert.ok(validateState(st).profiles.elite.coachPlan.program);
});
test("réparé ou refusé clairement : zone oubliée, trop de jours, repas absents, illisible", () => {
  const p = profile();
  const bad = (f) => { const a = answer(); f(a); return checkProgram(p, a, D); };
  // Ce qui se répare est réparé, et dit ; le programme n'est plus perdu pour un détail.
  const legs = bad((a) => { a.phases[0].days = a.phases[0].days.filter((d) => d.day !== 1); });
  assert.ok(legs.ok, legs.reason); assert.ok(legs.notes.some((n) => /complété.*jambes/.test(n)), legs.notes.join());
  assert.match(bad((a) => { delete a.menus; }).reason, /repas/);
  const six = bad((a) => { a.phases[0].days.push({ day: 6, name: "Plus", ex: [["dips", 3, "8-10", 60, ""]] }); });
  assert.ok(six.ok, six.reason); assert.ok(six.spec.phases.every((x) => x.week.length <= 5));
  const much = bad((a) => { for (const d of a.phases[0].days) for (const e of d.ex) if (!String(e[2]).includes(",")) e[1] = 6; });
  assert.ok(much.ok, much.reason);
  assert.equal(checkProgram(p, "{coupé", D).ok, false);
  assert.match(checkProgram(p, answer({ profile: "emilie" }), D).reason, /autre profil/);
  const odd = bad((a) => { a.phases[0].days[0].ex.push(["exercice-invente", 4, "8-10", 60, ""]); a.phases[3].kcal = -60; });
  assert.ok(odd.ok); assert.ok(odd.notes.some((n) => n.includes("exercice-invente"))); assert.equal(odd.spec.phases.find((x) => x.kind === "cut").kcal, -20);
});
test("repas : trois et une collation, quantités réalistes, plus de féculents les jours de muscu, aliments écartés", () => {
  const p = profile();
  run(p, `do=wish&avoid=${encodeURIComponent("le poisson et les noix")}`);
  run(p, `do=program&json=${enc(answer())}`); run(p, "do=answer&target=program&yes=1");
  for (let i = 0; i < 180; i += 5) {
    const day = addDays("2026-12-28", i), g = generateMeals(p, day), t = nutritionTargets(p, day);
    if (!g) continue;
    assert.deepEqual(g.meals.map((m) => m.name), ["Petit-déjeuner", "Déjeuner", "Collation", "Dîner"]);
    const rows = g.meals.flatMap((m) => m.rows);
    assert.ok(rows.every((r) => FOOD[r.food] && !avoidedFood(r.food, "poisson noix") && r.grams > 0 && r.grams <= 450), JSON.stringify(rows));
    assert.ok(Math.abs(g.total.cal - t.calories) / t.calories < 0.1, `${day} ${g.total.cal} / ${t.calories}`);
    assert.ok(g.total.p >= t.protein * 0.85 && g.total.p <= t.protein * 1.45, `${day} protéines ${g.total.p} / ${t.protein}`);
  }
  assert.ok(nutritionTargets(p, "2026-12-28").calories > nutritionTargets(p, "2027-01-03").calories);
  assert.ok(nutritionTargets(p, "2027-05-10").mean < nutritionTargets(p, "2026-12-28").mean, "déficit pendant la sèche");
  p.measurements.push({ id: "m", date: "2027-01-10", weight: 90, values: {}, source: "user" });
  assert.ok(nutritionTargets(p, "2027-01-11").protein > 170, "les quantités suivent le poids");
  assert.ok(shoppingList(p, "2026-12-28").some((g) => g.name === "Protéines"));
});
test("ancien programme gardé : reprise au bon endroit, recommencer, annuler, sans doublon ni perte", () => {
  const p = profile(), first = planned(p), done = p.plan.sessions.filter((s) => s.status === "completed").length;
  run(p, `do=program&json=${enc(answer())}`); run(p, "do=answer&target=program&yes=1");
  assert.equal(keptPlans(p).length, 1); assert.equal(keptPlans(p)[0].done, done);
  assert.match(run(p, "do=switch&which=old").text, /reprend où tu t'étais arrêté, lundi 28 décembre/);
  assert.deepEqual(planned(p), first);
  assert.ok(run(p, "do=switch&which=claude").ok);
  // Trois semaines plus tard, l'ancien reprend à la même semaine, décalée.
  for (const s of p.plan.sessions) if (s.date < "2027-01-20") s.status = "completed";
  assert.ok(run(p, "do=switch&which=old", "2027-01-20").ok);
  const next = p.plan.sessions.filter((s) => s.status === "planned" && s.source === "legacy" && s.date >= "2027-01-20").map((s) => `${s.date} ${s.name}`);
  assert.equal(next[0].slice(0, 10), "2027-01-25"); assert.equal(next[0].slice(11), first.find((x) => x >= "2026-12-28").slice(11));
  assert.equal(new Set(p.plan.sessions.map((s) => s.id)).size, p.plan.sessions.length);
  assert.match(run(p, "do=switch&which=claude&restart=1", "2027-01-20").text, /recommence au début/);
  assert.equal(p.coachPlan.program.start, "2027-01-25");
  assert.ok(planned(p).some((x) => x === "2027-01-25 Jambes"));
  p.workout = { exercises: [] };
  assert.equal(run(p, "do=switch&which=old", "2027-01-20").ok, false);
});
test("annuler juste après remet exactement l'ancien programme", () => {
  const p = profile(), first = planned(p);
  run(p, `do=program&json=${enc(answer())}`); run(p, "do=answer&target=program&yes=1");
  assert.match(run(p, "do=undo").text, /J'ai annulé : Nouveau programme/);
  assert.deepEqual(planned(p), first); assert.equal(p.coachPlan.program, null);
});
test("jambes : seulement des exercices déjà connus", () => {
  const p = profile(), ids = allowedExercises(p).map((e) => e.id);
  assert.ok(ids.includes("back-squat") && ids.includes("leg-press"));
  assert.ok(ids.every((id) => !/test/.test(id)));
});
test("la même réponse écrite autrement est comprise", () => {
  const p = profile(), a = answer(), names = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
  a.phases[0].days = a.phases[0].days.map((d) => ({ ...d, day: names[d.day - 1], ex: d.ex.map(([id, sets, reps, rest, note]) => ({ id, sets, reps: reps.replace("-", " à "), rest, note })), cardio: d.cardio ? d.cardio[0] : null }));
  a.menus = a.menus.map((m) => ({ "Petit-déjeuner": m[0], "Déjeuner": m[1], Collation: m[2], "Dîner": m[3].map((food) => ({ food })) }));
  const x = checkProgram(p, a, D), y = checkProgram(p, answer(), D);
  assert.ok(x.ok, x.reason);
  assert.deepEqual(x.spec.phases[0].week, y.spec.phases[0].week); assert.deepEqual(x.spec.menus, y.spec.menus);
});
