import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createTimer, pauseTimer, skipTimer, extendTimer, advanceTimer } from "../src/engine/timer.js";
import { IDLE_LIMIT, shouldStayAwake, timerCues, timerSignature } from "../src/engine/session-guard.js";
import { plannedReminders, reminderId } from "../src/engine/reminders.js";
import { backupDue, backupName, backupsToDelete, backupWeight } from "../src/engine/auto-backup.js";
import { initialState } from "../src/store/model.js";
import { freshBpm } from "../src/engine/heart-live.js";

const T0 = Date.parse("2026-12-25T10:00:00");
test("chrono : une échéance exacte par étape, annonce de l'étape suivante", () => {
  const t = createTimer([{ name: "A", seconds: 20 }, { name: "B", seconds: 10 }, { name: "C", seconds: 5 }], { name: "Tabata" }, T0);
  assert.deepEqual(timerCues(t), [
    { at: T0 + 20000, text: "B" },
    { at: T0 + 30000, text: "C" },
    { at: T0 + 35000, text: "Protocole terminé." },
  ]);
  const later = advanceTimer(t, T0 + 21000);
  assert.deepEqual(timerCues(later).map((c) => c.at), [T0 + 30000, T0 + 35000]);
});
test("chrono : pause, saut et +15 s mettent le service à jour", () => {
  const t = createTimer([{ name: "Repos", seconds: 90 }], { type: "rest" }, T0);
  assert.equal(timerCues(t)[0].text, "Repos terminé. Série suivante.");
  const paused = pauseTimer(t, T0 + 30000);
  assert.deepEqual(timerCues(paused), []);
  assert.equal(timerSignature(paused), "");
  assert.equal(timerCues(pauseTimer(paused, T0 + 60000))[0].at, T0 + 120000);
  assert.equal(timerCues(extendTimer(t, 15, T0 + 1000))[0].at, T0 + 105000);
  assert.deepEqual(timerCues(skipTimer(t, T0 + 1000)), []);
  assert.notEqual(timerSignature(t), timerSignature(extendTimer(t, 15, T0 + 1000)));
  assert.equal(timerSignature(t), timerSignature(advanceTimer(t, T0 + 5000)));
});
test("écran allumé pendant un chrono ou une séance active, jamais sans fin", () => {
  assert.equal(shouldStayAwake({ timer: { paused: false, done: false }, lastTouch: 0, now: T0 }), true);
  assert.equal(shouldStayAwake({ timer: { paused: true }, lastTouch: T0, now: T0 }), false);
  assert.equal(shouldStayAwake({ workout: {}, lastTouch: T0, now: T0 + IDLE_LIMIT - 1 }), true);
  assert.equal(shouldStayAwake({ workout: {}, lastTouch: T0, now: T0 + IDLE_LIMIT }), false);
  assert.equal(shouldStayAwake({ lastTouch: T0, now: T0 }), false);
});
test("rappels : 30 minutes avant, seulement les séances prévues et à venir", () => {
  const p = initialState().profiles.elite;
  p.plan = { sessions: [
    { id: "a", name: "Bras", status: "planned", date: "2026-12-26", time: "18:30" },
    { id: "b", name: "Fait", status: "completed", date: "2026-12-26", time: "18:30" },
    { id: "c", name: "Passé", status: "planned", date: "2026-12-25", time: "10:10" },
    { id: "d", name: "Loin", status: "planned", date: "2027-03-01", time: "18:00" },
  ] };
  p.preferences.dailyReminders = { photo: { date: "2026-12-28" }, review: { date: "" } };
  const list = plannedReminders(p, T0);
  assert.deepEqual(list.map((r) => r.key), ["seance-a", "suivi-photo-2026-12-28"]);
  assert.equal(list[0].at, Date.parse("2026-12-26T18:00:00"));
  assert.match(list[0].body, /Bras à 18 h 30/);
  for (const r of list) assert.ok(Number.isInteger(r.id) && r.id > 0 && r.id < 2147483647);
  assert.notEqual(reminderId("elite|a"), reminderId("emilie|a"));
});
test("sauvegarde automatique : jamais une appli vide, une copie par jour, 7 jours gardés", () => {
  const s = initialState();
  assert.equal(backupWeight(s), 0);
  assert.equal(backupDue(s, null, "2026-12-25"), false);
  s.profiles.elite.sessions.push({ id: "x" });
  assert.equal(backupDue(s, null, "2026-12-25"), true);
  const last = { day: "2026-12-25", weight: 1 };
  assert.equal(backupDue(s, last, "2026-12-25"), false);
  assert.equal(backupDue(s, last, "2026-12-26"), true);
  s.profiles.elite.nutrition.logs.push({ id: "y" });
  assert.equal(backupDue(s, last, "2026-12-25"), true);
  const names = Array.from({ length: 9 }, (_, i) => backupName(`2026-12-0${i + 1}`));
  assert.deepEqual(backupsToDelete([...names, backupName("2026-12-09", "101500"), "photo.jpg", "autre-sauvegarde.json"]), ["sauvegarde-2026-12-02.json", "sauvegarde-2026-12-01.json"]);
});
test("ceinture : une mesure ancienne n'est pas affichée comme du direct", () => {
  assert.equal(freshBpm({ status: "connected", bpm: 120, at: T0 }, T0 + 1000), 120);
  assert.equal(freshBpm({ status: "connected", bpm: 120, at: T0 }, T0 + 20000), null);
});
test("Android : service, rappels et ceinture déclarés", () => {
  const m = readFileSync("android/app/src/main/AndroidManifest.xml", "utf8");
  for (const x of ["TimerService", 'foregroundServiceType="specialUse"', "FOREGROUND_SERVICE_SPECIAL_USE", "POST_NOTIFICATIONS", "USE_EXACT_ALARM", "neverForLocation", "BLUETOOTH_CONNECT"]) assert.ok(m.includes(x), x);
  assert.match(readFileSync("android/app/capacitor.build.gradle", "utf8"), /local-notifications[\s\S]*|bluetooth-le/);
});
