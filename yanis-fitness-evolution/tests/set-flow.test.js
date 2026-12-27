import test from "node:test";
import assert from "node:assert/strict";
import { activeIndex, advance, answerFeel, clearFeel, feelNames, offerLoads, previewSet } from "../src/engine/set-flow.js";
import { parseCommand } from "../src/engine/yanis-bridge.js";
import { setCue, setSpoken } from "../src/engine/coach-voice.js";

const ex = (id, sets = 2, rest = 90, more = {}) => ({ exerciseId: id, targetSets: sets, rest, unit: "kg/main", sets: [], targetLoad: 14, repsLow: 8, repsHigh: 10, ...more });
const log = (w, i, feel = false) => { w.exercises[i].sets.push({ completed: true, reps: 10, weight: 14, rpe: null, rir: null }); return advance(w, i, feel); };
const seance = (...list) => ({ id: "w", currentIndex: 0, exercises: list });
const A = "curl-marteau-assis", B = "elevations-laterales-assises";

test("ressenti : une seule fois, après la dernière série, puis exercice suivant", () => {
  const w = seance(ex(A), ex(B));
  log(w, 0);
  assert.equal(feelNames(w), ""); assert.equal(w.currentIndex, 0);
  log(w, 0);
  assert.match(feelNames(w), /Curl marteau/);
  assert.equal(w.currentIndex, 0, "il reste sur l'exercice fini tant que la réponse n'est pas donnée");
  assert.equal(activeIndex(w), 1);
  assert.ok(answerFeel(w, "right"));
  assert.equal(w.currentIndex, 1); assert.equal(w.exercises[0].sets[1].rpe, 8); assert.equal(w.exercises[0].sets[0].rpe, null);
  assert.equal(w.feelAsk, undefined); assert.equal(answerFeel(w, "hard"), false);
});
test("ressenti déjà donné, bilan 1RM, ou réponse passée : pas de question en trop", () => {
  const w = seance(ex(A, 1), ex(B, 1)); log(w, 0, true); assert.equal(feelNames(w), ""); assert.equal(w.currentIndex, 1);
  const r = seance(ex(A, 1, 90, { rm: { sets: [{}] } }), ex(B, 1)); log(r, 0); assert.equal(feelNames(r), "");
  const s = seance(ex(A, 1), ex(B, 1)); log(s, 0); answerFeel(s, null); assert.equal(s.exercises[0].sets[0].rpe, null); assert.equal(s.currentIndex, 1);
  const c = seance(ex(A, 1), ex(B, 1)); log(c, 0); clearFeel(c); assert.equal(activeIndex(c), 0);
});
test("enchaînement sans repos : une question pour les deux, au moment du repos", () => {
  const w = seance(ex(A, 1, 0), ex(B, 1, 90), ex("curl-halteres-incline", 1));
  log(w, 0); assert.equal(feelNames(w), ""); assert.equal(w.currentIndex, 1);
  log(w, 1); assert.match(feelNames(w), / et /); answerFeel(w, "easy");
  assert.equal(w.currentIndex, 2); assert.ok(w.exercises.slice(0, 2).every((e) => e.sets[0].rpe === 6));
});
test("relecture avant d'enregistrer : exacte, et rien n'est écrit", () => {
  const p = { workout: seance(ex(A), ex(B)) }, before = JSON.stringify(p);
  const r = previewSet(p, { reps: 10, kg: null });
  assert.ok(r.ok); assert.match(r.text, /Curl marteau.*série 1 sur 2 : 10 répétitions à 14 kilos par haltère$/); assert.equal(r.short, "10 répétitions à 14 kilos par haltère");
  assert.equal(previewSet(p, { reps: null }).ok, false); assert.equal(previewSet(p, { reps: 500 }).ok, false); assert.equal(previewSet({}, { reps: 5 }).ok, false);
  assert.equal(JSON.stringify(p), before);
});
test("aucune charge ne change toute seule : hausse et baisse deviennent des propositions", () => {
  const w = seance(ex(A, 3, 90, { targetLoad: 16, autoIncrease: { from: 14, to: 16 }, recommendation: { decision: "increase", weight: 16 } }), ex(B, 3, 90, { rm: {}, autoIncrease: { from: 1, to: 2 } }));
  offerLoads({ sessions: [] }, w);
  assert.equal(w.exercises[0].targetLoad, 14); assert.deepEqual(w.exercises[0].loadOffer, { from: 14, to: 16 }); assert.equal(w.exercises[0].autoIncrease, null);
  assert.equal(w.exercises[1].loadOffer, undefined);
});
test("commandes de YANIS pour la série", () => {
  assert.equal(parseCommand("yanisfit://cmd/coach?do=set&id=ab12&reps=10&dry=1").dry, true);
  assert.equal(parseCommand("yanisfit://cmd/coach?do=feel&id=ab12&feel=hard").feel, "hard");
  assert.equal(parseCommand("yanisfit://cmd/coach?do=load&id=ab12&yes=0").yes, false);
  assert.match(setSpoken({ name: "Curl", count: 4, total: 4, reps: 10, kg: 14, ask: "Curl", next: "Dips", rest: 90 }), /notée.*Curl, c'était comment \? Facile, juste ou dur \? Repos 1 minute 30/);
  assert.doesNotMatch(setSpoken({ name: "Curl", count: 1, total: 4, reps: 10, kg: 14, next: "Curl", rest: 90 }), /comment/);
  assert.match(setCue({ exercise: "Curl", set: 1, sets: 4, kg: 14, reps: 10, offer: "Je te propose 16 kilos au lieu de 14." }), /16 kilos au lieu de 14\. Je valide \?$/);
});
