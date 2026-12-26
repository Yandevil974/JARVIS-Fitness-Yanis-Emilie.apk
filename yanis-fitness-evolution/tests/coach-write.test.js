// YANIS et Claude écrivent dans l'appli : aperçu, accord, annulation, et bilan 1RM guidé.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newProfile, initialState, validateState } from "../src/store/model.js";
import { defaultCoachPlan } from "../src/engine/coach-plan.js";
import { generatePlan, prepareWorkout } from "../src/engine/planner.js";
import { runCoach, coachReport, checkClaudeProposal, sessionToStart, setCue, liveWorkout } from "../src/engine/coach-voice.js";
import { parseCommand } from "../src/engine/yanis-bridge.js";
import { agenda, applyEdits, findByWords, parseDay, previewEdits, WRITE_ACTIONS } from "../src/engine/coach-write.js";
import { coachInsights } from "../src/engine/coach-insights.js";
import { rmAdvice, rmPlan, saveRm } from "../src/engine/rm-session.js";
import { historyFor } from "../src/engine/fitness.js";
import { effectiveOneRM, lastTopSet } from "../src/engine/force.js";
import { exerciseById } from "../src/data/library.js";
import { generateMeals } from "../src/engine/nutrition.js";
import { today, addDays, monday, uid } from "../src/engine/utils.js";

const T = today(), cmd = (q) => parseCommand(`yanisfit://cmd/coach?id=abcd1&${q}`);
function profile() {
  const p = newProfile("elite"), start = addDays(monday(T), -7);
  Object.assign(p.user, { age: 35, height: 178, weight: 82, sex: "male", startDate: start });
  p.plan = generatePlan(p, { source: "legacy", weeks: 20, startDate: start });
  for (const s of p.plan.sessions) if (s.date < T) s.status = "completed";
  p.coachPlan = defaultCoachPlan("elite", T);
  return p;
}
const edit = (p, e, dry) => runCoach(p, cmd(`do=edit${dry ? "&dry=1" : ""}&json=${encodeURIComponent(JSON.stringify(e))}`));
const on = (p, d) => p.plan.sessions.filter((s) => s.date === d && s.status === "planned").map((s) => s.name);
const valid = (p) => { const st = initialState(); st.profiles.elite = structuredClone(p); return validateState(st); };
const nextStrength = (p) => p.plan.sessions.find((s) => s.type === "strength" && s.status === "planned" && s.date > T);

test("remplacer la séance du jour par le bilan 1RM : aperçu sans rien changer, puis fait, puis annulé", () => {
  const p = profile(), s = nextStrength(p); s.date = T;
  const before = JSON.stringify(p), ask = [{ do: "rm_session", date: "cet après-midi", time: "16h", replace: true, lifts: ["bench", "row"] }];
  const dry = edit(p, ask, true);
  assert.ok(dry.ok, dry.text); assert.match(dry.text, /J'enlève/); assert.match(dry.text, /bilan 1RM/); assert.match(dry.text, /trois répétitions/);
  assert.equal(JSON.stringify(p), before);
  assert.ok(edit(p, ask).ok);
  assert.deepEqual(on(p, T), ["Bilan 1RM"]);
  assert.ok(valid(p));
  assert.ok(runCoach(p, cmd("do=undo")).ok);
  assert.ok(on(p, T).includes(s.name) && !on(p, T).includes("Bilan 1RM"));
  assert.ok(edit(p, { do: "delete", date: T }).ok); assert.deepEqual(on(p, T), []);
  assert.ok(edit(p, { do: "restore", date: T }).ok); assert.ok(on(p, T).includes(s.name));
});
test("bilan guidé : charges montées, essais au ressenti, 1RM noté, et jamais pris pour une charge d'entraînement", () => {
  const p = profile();
  edit(p, [{ do: "rm_session", date: T, lifts: ["bench"], replace: true }]);
  const w = prepareWorkout(p, sessionToStart(p, { name: "mon bilan 1RM" }).session); w.status = "completed"; p.workout = w;
  const t = w.exercises[0], log = (kg, reps, rpe) => { t.sets.push({ id: uid(), weight: kg, reps, rpe, rir: null, unit: t.unit, completed: true, createdAt: Date.now() + t.sets.length }); const a = rmAdvice(p, t, t.sets.at(-1), t.sets.length); if (a.stop) t.targetSets = t.sets.length; else { const n = t.rm.sets[t.sets.length]; if (n) n.kg = a.to; t.targetLoad = a.to; } saveRm(p, w, t); return a; };
  assert.equal(log(40, 8, 6).to, 52.5); // facile : on monte vite, sans repère connu
  log(52.5, 4, 6); const first = log(70, 2, 8); assert.match(first.msg, /Premier essai/); assert.equal(p.forceTests.length, 0);
  assert.match(setCue(liveWorkout(p)), /Développé couché.*Essai 1.*3 répétitions/);
  const a = log(80, 3, 8); assert.ok(a.to > 80 && a.to <= 85); assert.equal(p.forceTests.length, 1);
  const end = log(85, 3, 10); assert.ok(end.stop);
  assert.equal(p.forceTests.length, 1); assert.equal(p.forceTests[0].estimate, 93.5);
  p.sessions.push(w); p.workout = null;
  const ex = exerciseById(t.exerciseId);
  assert.equal(historyFor(p, ex.id, t.unit).length, 0); assert.equal(lastTopSet(p, ex.id, t.unit), null);
  assert.equal(effectiveOneRM(p, ex, t.unit).value, 93.5);
  assert.ok(valid(p));
});
test("charges du bilan : par paliers sous l'estimation, un essai seul plus prudent qu'assuré", () => {
  const p = profile(); p.forceTests.push({ id: "a", baseKey: "bench", exerciseId: null, estimate: 100, unit: "kg total", date: T });
  const solo = rmPlan(p, "bench", true), pair = rmPlan(p, "bench", false);
  assert.deepEqual(solo.sets.map((s) => s.reps), [8, 4, 2, 3, 3, 3]); assert.deepEqual(pair.sets.map((s) => s.reps), [8, 4, 2, 1, 1, 1]);
  assert.ok(solo.sets.every((s, i) => !i || s.kg >= solo.sets[i - 1].kg)); assert.ok(solo.sets.at(-1).kg <= 95 && pair.sets.at(-1).kg <= 105);
  assert.equal(rmPlan(p, "curl", false).single, false);
});
test("n'importe quelle séance : créer, déplacer, copier, changer un exercice, avec ses mots", () => {
  const p = profile(), free = addDays(T, 40);
  for (const s of p.plan.sessions) if (s.date === free) s.status = "superseded";
  assert.ok(edit(p, { do: "session", date: free, name: "Bras", ex: [["curl haltères incliné", 4, "8-10", 60], ["extension triceps à la poulie", 4, "10-12", 60]], cardio: "hiit piscine" }).ok);
  assert.equal(on(p, free).length, 2);
  assert.match(edit(p, { do: "replace_ex", date: free, exercise: "curl", with: "curl marteau" }).text, /par Curl marteau/);
  assert.match(edit(p, { do: "set_ex", date: free, exercise: "curl", sets: 5, reps: "10-12", load: 16 }).text, /5 × 10 à 12.*16 kilos/);
  assert.equal(prepareWorkout(p, p.plan.sessions.find((s) => s.date === free && s.type === "strength" && s.coachMade)).exercises[0].targetLoad, 16);
  assert.ok(edit(p, { do: "move", date: free, to: addDays(free, 1), time: "19:30" }).ok); assert.deepEqual(on(p, free), []);
  assert.match(edit(p, { do: "planb", date: addDays(free, 1), place: "voyage" }).text, /Laquelle/);
  const pb = edit(p, { do: "planb", date: addDays(free, 1), session: "Bras", place: "voyage" }); assert.ok(pb.ok, pb.text); assert.match(pb.text, /devient Pompes/);
  for (const e of p.plan.sessions.find((s) => s.date === addDays(free, 1) && s.type === "strength" && s.coachMade).exercises) assert.ok(!/haltere|poulie|barre/i.test(exerciseById(e.exerciseId).name), exerciseById(e.exerciseId).name);
  assert.ok(valid(p));
});
test("refus clairs, et rien à moitié fait", () => {
  const p = profile(), before = JSON.stringify({ ...p, coachPlan: null });
  for (const [e, re] of [[{ do: "tout effacer" }, /Je ne sais pas faire/], [{ do: "add_ex", date: nextStrength(p).date, ex: ["machin bidule"] }, /Je ne trouve pas l'exercice/], [{ do: "delete", date: addDays(T, 900) }, /Rien n'est prévu/], [{ do: "delete", date: "un jour" }, /Je ne comprends pas le jour/], [{ do: "food_swap", from: "saumon", to: "glace au chocolat bleu" }, /aliment|Chocolat/]]) assert.match(edit(p, e).text, re);
  const half = edit(p, [{ do: "delete", date: nextStrength(p).date }, { do: "tout effacer" }]);
  assert.equal(half.ok, false);
  const after = { ...p, coachPlan: null }; delete after.nutrition.swaps;
  assert.equal(JSON.stringify(after), before);
  assert.ok(!WRITE_ACTIONS.some((a) => /history|photo|backup/.test(a)));
});
test("repas, profil et carnet : écrits, pris en compte, annulables un par un", () => {
  const p = profile(), tomorrow = addDays(T, 1);
  assert.ok(edit(p, { do: "meal", date: tomorrow, meal: "dîner", foods: ["crevettes", "riz basmati", "courgettes"] }).ok);
  assert.ok(generateMeals(p, tomorrow).meals.at(-1).rows.some((r) => r.food === "Crevettes cuites"));
  assert.ok(edit(p, { do: "food_swap", from: "saumon", to: "thon frais" }).ok);
  for (let i = 0; i < 6; i++) assert.ok(!generateMeals(p, addDays(T, i)).meals.some((m) => m.rows.some((r) => r.food === "Saumon")));
  assert.ok(edit(p, { do: "ate", meal: "déjeuner" }).ok); assert.ok(p.nutrition.logs.length);
  assert.ok(edit(p, { do: "note", text: "Préfère s'entraîner le soir" }).ok);
  assert.ok(edit(p, { do: "profile", weight: 83.4 }).ok);
  const r = coachReport(p); assert.deepEqual(r.notebook, ["Préfère s'entraîner le soir"]);
  for (let i = 0; i < 5; i++) assert.ok(runCoach(p, cmd("do=undo")).ok, `annulation ${i}`);
  assert.equal(p.nutrition.logs.length, 0); assert.equal(p.measurements.length, 0); assert.equal((p.coachPlan.notebook || []).length, 0); assert.deepEqual(p.nutrition.swaps, []);
  assert.ok(valid(p));
});
test("Claude propose des modifications précises : vérifiées, montrées, appliquées après un oui", () => {
  const p = profile(), d = nextStrength(p).date;
  const j = { title: "Plus de biceps", why: "Ils stagnent.", edits: [{ do: "add_ex", date: d, ex: [["curl marteau", 3, "10-12", 60, ""]] }] };
  assert.ok(runCoach(p, cmd(`do=claude&json=${encodeURIComponent(JSON.stringify(j))}`)).ok);
  assert.match(p.coachPlan.claude.lines[0], /Curl marteau/);
  assert.match(runCoach(p, cmd("do=answer&target=claude&yes=1")).text, /C'est appliqué/);
  assert.ok(p.plan.sessions.find((s) => s.date === d && s.type === "strength").exercises.some((e) => exerciseById(e.exerciseId).name === "Curl marteau"));
  assert.equal(checkClaudeProposal(p, { title: "x", edits: [{ do: "formater" }] }).ok, false);
});
test("il anticipe : séance oubliée, pesée, bilan 1RM ; jamais le sommeil", () => {
  const p = profile(), s = p.plan.sessions.find((x) => x.type === "strength" && x.date < T); s.date = addDays(T, -2); s.status = "planned";
  const keys = coachInsights(p).map((i) => i.key);
  assert.ok(keys.includes("missed") && keys.includes("weigh") && keys.includes("rm"));
  assert.ok(!/sommeil|dormi/i.test(JSON.stringify(coachInsights(p))));
  assert.ok(JSON.stringify(coachReport(p)).length < 30000);
});
test("jours et exercices dits avec ses mots", () => {
  assert.equal(parseDay("demain", "2026-12-26"), "2026-12-27"); assert.equal(parseDay("lundi", "2026-12-26"), "2026-12-28"); assert.equal(parseDay("cet après-midi", "2026-12-26"), "2026-12-26");
  const p = profile();
  assert.match(findByWords(p, "développé couché haltères").name, /Développé couché haltères/); assert.equal(findByWords(p, "zorglub"), null);
  assert.equal(previewEdits(p, []).ok, false); assert.ok(agenda(p).length);
  assert.equal(applyEdits(p, [{ do: "constructor" }]).ok, false);
});

test("contrat avec YANIS : chaque action décrite à Gemini et à Claude est comprise telle quelle", () => {
  const p = profile(), d = p.plan.sessions.find((s) => s.type === "strength" && s.status === "planned" && s.date > T).date, one = (x) => { const r = edit(p, x); assert.ok(r.ok, `${x.do} : ${r.text}`); return r.text; };
  const day = p.plan.sessions.filter((s) => s.date === d && s.type === "strength" && s.status === "planned"), session = day[0].name, ex = (i) => exerciseById(p.plan.sessions.find((s) => s.id === day[0].id).exercises[i].exerciseId).name;
  one({ do: "set_ex", date: d, session, exercise: ex(0), sets: 3, reps: "8-10", rest: 90, load: 20 });
  one({ do: "add_ex", date: d, session, ex: ["pompes", 3, "12", 60, "propre"] });
  one({ do: "remove_ex", date: d, session, exercise: "pompes" });
  one({ do: "replace_ex", date: d, session, exercise: ex(1) });
  one({ do: "planb", date: d, session, minutes: 30 });
  one({ do: "move", date: d, to: addDays(d, 60), time: "18:00", session });
  one({ do: "copy", date: addDays(d, 60), to: addDays(d, 61) });
  one({ do: "delete", date: addDays(d, 61) }); one({ do: "restore", date: addDays(d, 61) });
  one({ do: "rm_session", date: addDays(d, 62), lifts: ["squat", "bench", "row"], solo: true, replace: true });
  one({ do: "session", date: addDays(d, 63), name: "Bras", ex: [["curl haltères incliné", 4, "8-10", 60, ""]], replace: true });
  one({ do: "food_swap", from: "Riz basmati cuit", to: "Patate douce cuite" });
  one({ do: "profile", weight: 82 }); one({ do: "refuse", exercise: "hack squat" }); one({ do: "accept", exercise: "hack squat" });
  one({ do: "cardio_done", type: "aqua hiit", minutes: 30, rpe: 7 });
  one({ do: "note", text: "Préfère le soir" }); one({ do: "forget_note", text: "soir" }); one({ do: "tone", tone: "dur" }); one({ do: "goal", text: "Plus de bras" });
  one({ do: "meal", date: T, meal: "déjeuner", foods: ["poulet", "riz", "brocoli"] }); one({ do: "ate", meal: "petit-déjeuner" }); one({ do: "ate", foods: [["riz", 200]] });
  one({ do: "equipment", remove: ["rameur"] });
  assert.ok(valid(p));
});
