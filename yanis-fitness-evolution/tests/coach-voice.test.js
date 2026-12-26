import test from "node:test";
import assert from "node:assert/strict";
import { newProfile } from "../src/store/model.js";
import { addDays, today, monday, uid } from "../src/engine/utils.js";
import { defaultCoachPlan, validCoachPlan, currentBlock, dueReview, shapeSession, coachTimeline } from "../src/engine/coach-plan.js";
import { parseCommand } from "../src/engine/yanis-bridge.js";
import { coachReport, checkClaudeProposal, runCoach, setSpoken } from "../src/engine/coach-voice.js";

const T = today();
function profile(id = "elite", weeksAgo = 4) {
  const p = newProfile(id);
  p.coachPlan = { ...defaultCoachPlan(id, "2026-12-25"), start: addDays(monday(T), -7 * weeksAgo), goal: null, status: "active" };
  return p;
}
const cmd = (q) => parseCommand(`yanisfit://cmd/coach?id=abcd1234&${q}`);
test("commandes : liste fermée, identifiant obligatoire", () => {
  assert.equal(parseCommand("yanisfit://cmd/coach?do=light"), null);
  assert.equal(cmd("do=delete"), null);
  assert.equal(cmd("do=light").op, "light");
  const s = cmd("do=set&reps=10&kg=42,5&feel=easy");
  assert.deepEqual([s.reps, s.kg, s.feel], [10, 42.5, "easy"]);
  assert.equal(cmd("do=set&reps=10&feel=nimporte").feel, null);
});
test("compte rendu : complet, court, sans photo ni journal", () => {
  const p = profile();
  p.photos.push({ id: "x", date: T, data: "data:image/jpeg;base64,AAAA" });
  p.nutrition.logs.push({ id: "n", date: T, food: "pizza-journal", grams: 100 });
  const json = JSON.stringify(coachReport(p));
  assert.ok(json.length < 15000, String(json.length));
  assert.ok(!json.includes("base64") && !json.includes("pizza-journal"));
  assert.ok(JSON.parse(json).muscles.find((m) => m.key === "jambes").own);
  assert.equal(coachReport(newProfile("elite")).ready, false);
  assert.equal(coachReport({ ...profile("emilie"), coachPlan: { ...defaultCoachPlan("emilie") } }).active, false);
});
test("Claude : seulement ce qui est permis, dans les limites", () => {
  const p = profile();
  const ok = checkClaudeProposal(p, JSON.stringify({ title: "Épaules <b>", why: "Ça stagne.", changes: [
    { type: "muscle", key: "epaules", sets: 9 }, { type: "muscle", key: "jambes", sets: 2 }, { type: "muscle", key: "inconnu", sets: 2 }, { type: "effacer" }, { type: "phase", kind: "cut", weeks: 30 },
  ] }));
  assert.ok(ok.ok);
  assert.deepEqual(ok.proposal.changes, [{ type: "muscle", key: "epaules", sets: 2 }, { type: "phase", kind: "cut", weeks: 8 }]);
  assert.ok(ok.refused.some((t) => /Jambes/.test(t)));
  assert.ok(!ok.proposal.title.includes("<"));
  assert.equal(checkClaudeProposal(p, "pas du json").ok, false);
  assert.equal(checkClaudeProposal(p, { changes: [{ type: "muscle", key: "jambes", sets: 2 }] }).ok, false);
  assert.equal(checkClaudeProposal(p, { profile: "emilie", changes: [] }).ok, false);
  assert.equal(checkClaudeProposal(profile("emilie"), { changes: [{ type: "phase", kind: "cut", weeks: 6 }] }).ok, false);
  assert.equal(checkClaudeProposal(p, { title: "Rien", changes: [] }).ok, true);
});
test("Claude : rien avant le oui, appliqué ensuite, puis annulable", () => {
  const p = profile();
  const json = encodeURIComponent(JSON.stringify({ title: "Maintien", why: "Repos.", changes: [{ type: "phase", kind: "maintain", weeks: 2 }, { type: "muscle", key: "dos", sets: -2 }] }));
  assert.ok(runCoach(p, cmd(`do=claude&json=${json}`)).ok);
  assert.equal(p.coachPlan.extra.length, 0);
  assert.ok(runCoach(p, cmd("do=answer&target=claude&yes=1")).ok);
  assert.equal(currentBlock(p, addDays(monday(T), 9)).applied, "maintain");
  assert.equal(p.coachPlan.boosts.dos, -2);
  assert.ok(validCoachPlan(p.coachPlan));
  assert.equal(runCoach(p, cmd("do=answer&target=claude&yes=1")).ok, false);
  assert.ok(runCoach(p, cmd("do=undo")).ok);
  assert.equal(p.coachPlan.extra.length, 0);
  assert.equal(p.coachPlan.boosts.dos, undefined);
});
test("Claude : un non ne change rien ; pas deux sèches à la suite", () => {
  const p = profile();
  const cut = encodeURIComponent(JSON.stringify({ title: "Sèche", why: "", changes: [{ type: "phase", kind: "cut", weeks: 6 }] }));
  runCoach(p, cmd(`do=claude&json=${cut}`));
  runCoach(p, cmd("do=answer&target=claude"));
  assert.equal(p.coachPlan.extra.length, 0);
  p.coachPlan.extra = [{ key: "x", kind: "cut", from: addDays(T, -40), to: addDays(T, -10) }];
  assert.equal(runCoach(p, cmd(`do=claude&json=${cut}`)).ok, false);
});
test("moins de séries : jamais les jambes, jamais sous deux séries", () => {
  const p = profile();
  p.coachPlan.boosts = { dos: -4, pec: -4 };
  for (const s of p.plan.sessions.filter((x) => x.type === "strength").slice(0, 30)) {
    const r = shapeSession(p, s, null);
    r.session.exercises.forEach((e, i) => assert.ok(e.targetSets >= Math.min(2, s.exercises[i]?.targetSets ?? 2)));
    assert.ok(r.changes.every((c) => !("target" in c) && c.from !== c.to));
  }
});
test("mesures dictées : notées, fusionnées le même jour, refusées si impossibles", () => {
  const p = profile(), n = p.measurements.length;
  assert.ok(runCoach(p, cmd("do=measure&weight=82&waist=86")).ok);
  assert.ok(runCoach(p, cmd("do=measure&arm=37,5")).ok);
  assert.equal(p.measurements.length, n + 1);
  const m = p.measurements.at(-1);
  assert.deepEqual([m.weight, m.values.taille, m.values.brasD], [82, 86, 37.5]);
  assert.equal(runCoach(p, cmd("do=measure&weight=820")).ok, false);
  assert.equal(runCoach(p, cmd("do=measure")).ok, false);
});
test("séance allégée ou jour en moins : vrai résultat, refus expliqué", () => {
  const p = profile();
  const s = p.plan.sessions.find((x) => x.type === "strength" && x.date >= T);
  s.date = T;
  assert.ok(runCoach(p, cmd("do=light")).ok);
  assert.equal(p.coachPlan.today.choice, "light");
  p.workout = { exercises: [] };
  assert.equal(runCoach(p, cmd("do=light")).ok, false);
  delete p.workout;
  assert.ok(runCoach(p, cmd("do=shorten&week=next")).ok);
  assert.ok(runCoach(p, cmd("do=restore&week=next")).ok);
  assert.equal(runCoach(p, cmd("do=restore&week=next")).ok, false);
});
test("bilan à la voix : seulement s'il est prêt, coach inactif refusé", () => {
  const p = profile("elite", 2);
  assert.ok(dueReview(p));
  assert.ok(runCoach(p, cmd("do=answer&yes=1")).ok);
  assert.equal(runCoach(p, cmd("do=answer&yes=1")).ok, false);
  p.coachPlan.status = "proposed";
  assert.equal(runCoach(p, cmd("do=undo")).ok, false);
});
test("phrase après une série", () => {
  assert.equal(
    setSpoken({ name: "Curl", count: 2, total: 4, reps: 10, kg: 42.5, advice: { msg: "Je monte à 45 kg." }, next: "Curl", rest: 90 }),
    "Série 2 sur 4 notée, Curl : 10 fois à 42,5 kilos. Je monte à 45 kg. Repos 1 minute 30.",
  );
  assert.match(setSpoken({ name: "Curl", count: 4, total: 4, reps: 10, kg: 0, next: null, rest: 0 }), /Tous les exercices sont faits/);
});
test("commencer la construction tout de suite : semaines de réglage reprises, fin juin gardée, annulable", () => {
  const p = profile();
  p.coachPlan = { ...defaultCoachPlan("elite", "2026-12-25") };
  p.coachPlan.extra = [{ key: "build-2026-12-28", kind: "build", from: "2026-12-28", to: "2027-01-17" }];
  const r = runCoach(p, cmd("do=build"), "2026-12-26");
  assert.ok(r.ok, r.text);
  assert.match(r.text, /lundi 28 décembre, pour 12 semaines, jusqu'au dimanche 21 mars/);
  assert.equal(p.coachPlan.extra.length, 0);
  assert.equal(currentBlock(p, "2026-12-29").applied, "build");
  const steps = coachTimeline(p);
  assert.deepEqual(steps.slice(0, 2).map((b) => [b.kind, b.from, b.weeks]), [["build", "2026-12-28", 12], ["light", "2027-03-22", 1]]);
  assert.equal(steps.find((b) => b.kind === "final").to, "2027-06-27");
  assert.ok(validCoachPlan(p.coachPlan));
  assert.equal(runCoach(p, cmd("do=build"), "2026-12-26").ok, false);
  assert.ok(runCoach(p, cmd("do=undo"), "2026-12-26").ok);
  assert.equal(currentBlock(p, "2026-12-29").applied, "build"); // la phase déjà ajoutée par Claude revient
  assert.equal(p.coachPlan.extra.length, 1);
});
test("construction en cours de réglage : cette semaine ou lundi prochain, jamais après", () => {
  const make = () => { const p = profile(); p.coachPlan = defaultCoachPlan("elite", "2026-12-25"); return p; };
  let p = make();
  assert.match(runCoach(p, cmd("do=build&week=next"), "2026-12-30").text, /lundi 4 janvier, pour 11 semaines/);
  assert.equal(currentBlock(p, "2026-12-30").applied, "calib");
  p = make();
  assert.match(runCoach(p, cmd("do=build"), "2026-12-30").text, /commence maintenant, pour 12 semaines/);
  p = make();
  assert.equal(runCoach(p, cmd("do=build&week=next"), "2027-01-05").ok, false);
  assert.equal(runCoach(p, cmd("do=build"), "2027-02-01").ok, false);
});
test("programme complet : but, phases sans trou jusqu'à fin juin, échéances, jambes jamais citées", () => {
  const p = profile();
  p.coachPlan = defaultCoachPlan("elite", "2026-12-25");
  runCoach(p, cmd("do=build"), "2026-12-26");
  const r = coachReport(p, "2026-12-26"), x = r.program;
  assert.match(r.goal, /abdos et biceps/);
  assert.equal(x.goalDate, "2027-06-27");
  assert.equal(x.weeksLeft, 27);
  assert.equal(x.steps.at(-1).to, "2027-06-27");
  x.steps.forEach((s, i) => i && assert.equal(s.from, addDays(x.steps[i - 1].to, 1)));
  assert.ok(x.steps.find((s) => s.name === "Sèche douce").needsYes);
  assert.ok(x.reviews.length >= 4 && x.reviews.every((d) => d > "2026-12-26" && d <= "2027-06-27"));
  assert.ok(!JSON.stringify(x.adds).includes("Jambes"));
  assert.ok(JSON.stringify(r).length < 16000, String(JSON.stringify(r).length));
  const e = profile("emilie");
  assert.equal(coachReport(e).program.goalDate, null);
  assert.ok(!JSON.stringify(coachReport(e).program).includes("Sèche"));
});
test("la frise montre la phase vraiment appliquée, même sur une partie seulement d'une autre", () => {
  const p = profile();
  p.coachPlan = defaultCoachPlan("elite", "2026-12-25");
  p.coachPlan.extra = [{ key: "maintain-2027-02-01", kind: "maintain", from: "2027-02-01", to: "2027-02-14" }];
  for (const b of coachTimeline(p, "2027-06-27"))
    for (let d = b.from; d <= b.to; d = addDays(d, 7)) assert.equal(currentBlock(p, d).applied, b.applied);
});
