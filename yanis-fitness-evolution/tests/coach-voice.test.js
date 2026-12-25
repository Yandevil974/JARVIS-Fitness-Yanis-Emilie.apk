import test from "node:test";
import assert from "node:assert/strict";
import { newProfile } from "../src/store/model.js";
import { addDays, today, monday, uid } from "../src/engine/utils.js";
import { defaultCoachPlan, validCoachPlan, currentBlock, dueReview, shapeSession } from "../src/engine/coach-plan.js";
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
