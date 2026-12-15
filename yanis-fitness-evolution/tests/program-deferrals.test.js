import test from "node:test";
import assert from "node:assert/strict";
import { newProfile, initialState, validateState } from "../src/store/model.js";
import { generatePlan } from "../src/engine/planner.js";
import {
  deferProgramWeek,
  previewProgramWeekDeferral,
  programSchedulePosition,
} from "../src/engine/program-deferrals.js";
import { sourceDay, sourcePosition } from "../src/engine/source-schedule.js";
import { interpretCommand, applyCoachAction } from "../src/engine/coach.js";
import { addDays, monday, today } from "../src/engine/utils.js";

function activeProfile() {
  const p = newProfile("elite");
  p.user.startDate = addDays(monday(today()), -70);
  p.plan = generatePlan(p, {
    source: "legacy",
    weeks: 52,
    startDate: p.user.startDate,
    frequency: p.user.frequency,
  });
  return p;
}

test("A rest-week deferral shifts pending current/future schedule only and preserves completed history", () => {
  const p = activeProfile(),
    weekStart = monday(today()),
    completed = p.plan.sessions.find(
      (session) => session.status === "planned" && session.date < weekStart,
    );
  assert.ok(completed);
  completed.status = "completed";
  p.sessions = [
    {
      id: "actual-session",
      date: today(),
      status: "completed",
      planId: completed.id,
      exercises: [],
    },
  ];
  const past = p.plan.sessions.find((session) => session.date < weekStart),
    snapshot = structuredClone(p),
    preview = previewProgramWeekDeferral(p),
    result = deferProgramWeek(p),
    byId = new Map(
      result.profile.plan.sessions.map((session) => [session.id, session]),
    );

  assert.ok(preview.currentWeekCount > 0);
  assert.ok(preview.shifted.length > preview.currentWeekCount);
  assert.equal(result.moved, preview.shifted.length);
  assert.equal(result.profile.plan.weeks, snapshot.plan.weeks + 1);
  for (const session of preview.shifted) {
    assert.equal(byId.get(session.id).date, addDays(session.date, 7));
    assert.equal(byId.get(session.id).status, "planned");
    assert.equal(byId.get(session.id).originalDate, session.date);
    assert.equal(
      byId.get(session.id).scheduleHistory.at(-1).reason,
      "semaine-de-repos",
    );
  }
  assert.equal(byId.get(completed.id).date, completed.date);
  assert.equal(byId.get(completed.id).status, "completed");
  assert.equal(byId.get(past.id).date, past.date);
  assert.deepEqual(result.profile.sessions, snapshot.sessions);
  assert.equal(result.profile.programDeferrals.length, 1);
  assert.equal(result.profile.programDeferrals[0].weekStart, weekStart);
  assert.deepEqual(
    p,
    snapshot,
    "the operation is pure and does not mutate its input",
  );
  assert.throws(() => deferProgramWeek(result.profile), /déjà été déclarée/);
});

test("An already-rescheduled make-up from this week stays next week as the rest-week replacement", () => {
  const p = activeProfile(),
    weekStart = monday(today()),
    weekEnd = addDays(weekStart, 6),
    original = p.plan.sessions.find(
      (session) =>
        session.status === "planned" &&
        session.date >= weekStart &&
        session.date <= weekEnd,
    );
  assert.ok(original);
  original.status = "missed";
  const shiftedStrengthDays = new Set(
    p.plan.sessions
      .filter(
        (session) =>
          session.status === "planned" &&
          session.type === "strength" &&
          session.date >= weekStart &&
          session.date <= weekEnd,
      )
      .map((session) => addDays(session.date, 7)),
  );
  const makeUpDate = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, 7 + index),
  ).find((date) => !shiftedStrengthDays.has(date));
  assert.ok(makeUpDate);
  const makeUp = structuredClone(original);
  makeUp.id = "make-up-from-this-week";
  makeUp.status = "planned";
  makeUp.rescheduledFrom = original.id;
  makeUp.date = makeUpDate;
  p.plan.sessions.push(makeUp);

  const preview = previewProgramWeekDeferral(p),
    result = deferProgramWeek(p),
    savedMakeUp = result.profile.plan.sessions.find(
      (session) => session.id === makeUp.id,
    );
  assert.ok(preview.carryOvers.some((session) => session.id === makeUp.id));
  assert.equal(savedMakeUp.date, makeUp.date);
  assert.equal(savedMakeUp.status, "planned");
  assert.ok(
    result.profile.plan.sessions.find((session) => session.id === original.id),
  );
  assert.equal(
    result.profile.plan.sessions.find((session) => session.id === original.id)
      .status,
    "missed",
  );
});

test("A pause freezes source-program progression for the current calendar week, then resumes the same week", () => {
  const p = activeProfile(),
    weekStart = monday(today()),
    before = sourcePosition(p, weekStart),
    result = deferProgramWeek(p),
    during = sourcePosition(result.profile, weekStart),
    duringSunday = sourcePosition(result.profile, addDays(weekStart, 6)),
    after = sourcePosition(result.profile, addDays(weekStart, 7));

  assert.equal(during.paused, true);
  assert.equal(duringSunday.paused, true);
  assert.equal(during.weekGlobal, before.weekGlobal);
  assert.equal(duringSunday.weekGlobal, before.weekGlobal);
  assert.equal(after.paused, false);
  assert.equal(after.weekGlobal, before.weekGlobal);
  assert.equal(sourceDay(result.profile, weekStart).type, "rest");
  assert.equal(
    sourceDay(result.profile, addDays(weekStart, 2)).name,
    "Repos · programme décalé d’une semaine",
  );
});

test("Several deferrals accumulate without advancing the program during a rest week", () => {
  const p = activeProfile(),
    weekStart = monday(today());
  p.programDeferrals = [
    {
      id: "previous-week",
      weekStart: addDays(weekStart, -7),
      createdAt: Date.now() - 7 * 86400000,
      sessionsShifted: 1,
    },
    {
      id: "current-week",
      weekStart,
      createdAt: Date.now(),
      sessionsShifted: 1,
    },
  ];
  const during = programSchedulePosition(p, p.user.startDate, today()),
    next = programSchedulePosition(p, p.user.startDate, addDays(weekStart, 7));
  assert.equal(during.paused, true);
  assert.equal(during.delayDays, 7);
  assert.equal(next.delayDays, 14);
  assert.equal(during.weekGlobal, next.weekGlobal);
});

test("An active scheduled workout or timer blocks a whole-program shift", () => {
  const p = activeProfile(),
    first = previewProgramWeekDeferral(p).shifted[0];
  assert.ok(first);
  p.workout = { planId: first.id };
  assert.throws(() => deferProgramWeek(p), /en cours/);
  p.workout = null;
  p.timer = { meta: { planId: first.id } };
  assert.throws(() => deferProgramWeek(p), /en cours/);
});

test("A concise request to put this week at rest proposes a full-program deferral without applying it", () => {
  const p = activeProfile(),
    original = structuredClone(p),
    response = interpretCommand(p, "Mets-moi en repos pour la semaine.");
  assert.equal(response.action?.type, "defer-week");
  assert.match(response.text, /Confirmez en appliquant le décalage/);
  assert.deepEqual(p, original, "the request only proposes; it does not apply");
  const result = applyCoachAction(p, response.action);
  assert.equal(result.profile.programDeferrals.length, 1);
  assert.equal(
    result.profile.programDeferrals[0].sessionsShifted,
    original.plan.sessions.filter(
      (session) =>
        session.status === "planned" && session.date >= monday(today()),
    ).length,
  );
});

test("JARVIS proposes the seven-day deferral for a natural rest-week request; confirmation applies it", () => {
  const p = activeProfile(),
    response = interpretCommand(
      p,
      "Est-ce que Jarvis peut décaler ma semaine, je suis en repos cette semaine, reporte ce que je n'ai pas pu faire à la semaine prochaine et décale tout mon programme d'une semaine.",
    );
  assert.equal(response.action?.type, "defer-week");
  assert.match(response.text, /séances déjà terminées/);
  const result = applyCoachAction(p, response.action);
  assert.equal(result.profile.programDeferrals.length, 1);
  assert.match(result.detail, /décalé.*7 jours/);
  assert.equal(
    result.profile.adaptations[0].label,
    "Semaine de repos · programme décalé",
  );
});

test("A generated new plan clears old rest-week offsets and state validation checks deferrals", () => {
  const state = initialState(),
    p = state.profiles.elite;
  p.programDeferrals.push({
    id: "rest-week",
    weekStart: monday(today()),
    createdAt: Date.now(),
    sessionsShifted: 2,
  });
  const valid = validateState(state);
  assert.equal(valid.profiles.elite.programDeferrals.length, 1);

  const invalid = structuredClone(state);
  invalid.profiles.elite.programDeferrals[0].sessionsShifted = -1;
  assert.throws(() => validateState(invalid), /Blocs décalés/);
});
