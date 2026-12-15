import { today, monday, addDays, dayDiff, uid } from "./utils.js";
import { validDate } from "./validation.js";

export const PROGRAM_DEFERRAL_DAYS = 7;

function deferralsFor(p) {
  return [...(p.programDeferrals || [])].sort((a, b) =>
    a.weekStart.localeCompare(b.weekStart),
  );
}

/**
 * Maps a calendar date onto the original programme timeline. A declared rest
 * week freezes progress for seven days; dates after it resume at the same
 * programme week, while dates before it keep their original labels.
 */
export function programSchedulePosition(p, startDate, date = today()) {
  const weekStart = monday(date),
    deferrals = deferralsFor(p),
    paused = deferrals.some((entry) => entry.weekStart === weekStart),
    elapsedDeferrals = deferrals.filter(
      (entry) => addDays(entry.weekStart, PROGRAM_DEFERRAL_DAYS) <= date,
    ).length,
    delayDays = elapsedDeferrals * PROGRAM_DEFERRAL_DAYS,
    effectiveDate = paused
      ? addDays(weekStart, -delayDays)
      : addDays(date, -delayDays),
    elapsedDays = dayDiff(effectiveDate, startDate),
    weekGlobal = Math.max(0, Math.floor(elapsedDays / 7));

  return {
    date,
    effectiveDate,
    delayDays,
    elapsedDays: Math.max(0, elapsedDays),
    weekGlobal,
    paused,
    beforeStart: elapsedDays < 0,
    afterEnd: elapsedDays >= 52 * 7,
    weekStart: paused
      ? weekStart
      : addDays(startDate, weekGlobal * 7 + delayDays),
  };
}

function isCarryOverForCurrentWeek(
  session,
  sessions,
  weekStart,
  weekEnd,
  nextWeekEnd,
) {
  if (
    !session.rescheduledFrom ||
    session.date <= weekEnd ||
    session.date > nextWeekEnd
  )
    return false;
  const original = sessions.find((item) => item.id === session.rescheduledFrom);
  return !!original && original.date >= weekStart && original.date <= weekEnd;
}

/** Read-only preview shared by the calendar UI and the confirmation dialog. */
export function previewProgramWeekDeferral(p, date = today()) {
  const weekStart = monday(date),
    weekEnd = addDays(weekStart, 6),
    nextWeekEnd = addDays(weekStart, 13),
    sessions = p.plan?.sessions || [],
    alreadyDeferred = deferralsFor(p).some(
      (entry) => entry.weekStart === weekStart,
    ),
    carryOvers = sessions.filter(
      (session) =>
        session.status === "planned" &&
        isCarryOverForCurrentWeek(
          session,
          sessions,
          weekStart,
          weekEnd,
          nextWeekEnd,
        ),
    ),
    carryOverIds = new Set(carryOvers.map((session) => session.id)),
    shifted = sessions.filter(
      (session) =>
        session.status === "planned" &&
        session.date >= weekStart &&
        !carryOverIds.has(session.id),
    );

  return {
    weekStart,
    weekEnd,
    nextWeekStart: addDays(weekStart, PROGRAM_DEFERRAL_DAYS),
    nextWeekEnd,
    alreadyDeferred,
    currentWeekCount: shifted.filter((session) => session.date <= weekEnd)
      .length,
    futureCount: shifted.filter((session) => session.date > weekEnd).length,
    shifted,
    carryOvers,
  };
}

/**
 * Shift this calendar week and every still-planned programme item by seven
 * days. Completed work and logged results remain on their actual dates.
 */
export function deferProgramWeek(p, date = today()) {
  if (!validDate(date) || monday(date) !== monday(today()))
    throw new Error("Le report s’applique uniquement à la semaine en cours.");
  if (!p?.plan?.sessions) throw new Error("Aucun programme actif à décaler.");

  const preview = previewProgramWeekDeferral(p, date);
  if (preview.alreadyDeferred)
    throw new Error("Cette semaine a déjà été déclarée en repos et décalée.");
  if (!preview.shifted.length)
    throw new Error(
      "Aucune séance planifiée cette semaine ou à venir à décaler.",
    );

  const movedIds = new Set(preview.shifted.map((session) => session.id));
  if (movedIds.has(p.workout?.planId) || movedIds.has(p.timer?.meta?.planId))
    throw new Error(
      "Une séance ou un protocole du programme est en cours. Terminez-le avant de décaler la semaine.",
    );

  const profile = structuredClone(p),
    movedAt = Date.now();
  for (const session of profile.plan.sessions) {
    if (!movedIds.has(session.id)) continue;
    const from = session.date,
      to = addDays(from, PROGRAM_DEFERRAL_DAYS);
    session.scheduleHistory = [
      ...(session.scheduleHistory || []),
      {
        from,
        to,
        fromTime: session.time || null,
        toTime: session.time || null,
        at: movedAt,
        reason: "semaine-de-repos",
      },
    ];
    session.originalDate = session.originalDate || from;
    session.date = to;
    session.scheduleModified = true;
  }

  // Do not silently place two strength sessions on the same day when an
  // individually rescheduled make-up already occupies next week's slot.
  const strengthByDate = new Map();
  for (const session of profile.plan.sessions) {
    if (
      session.status !== "planned" ||
      session.type !== "strength" ||
      session.parentId
    )
      continue;
    const list = strengthByDate.get(session.date) || [];
    list.push(session);
    strengthByDate.set(session.date, list);
  }
  const overlap = [...strengthByDate.values()].find(
    (list) =>
      list.length > 1 && list.some((session) => movedIds.has(session.id)),
  );
  if (overlap)
    throw new Error(
      "Le report créerait deux séances de musculation le même jour. Déplacez d’abord la séance de rattrapage dans le calendrier.",
    );

  profile.plan.sessions.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      (a.time || "").localeCompare(b.time || ""),
  );
  if (profile.plan.startDate && profile.plan.sessions.length) {
    const lastDate = profile.plan.sessions.at(-1).date,
      requiredWeeks = Math.max(
        1,
        Math.ceil((dayDiff(lastDate, profile.plan.startDate) + 1) / 7),
      );
    profile.plan.weeks = Math.max(profile.plan.weeks || 0, requiredWeeks);
  }
  profile.programDeferrals = [
    ...(profile.programDeferrals || []),
    {
      id: uid(),
      weekStart: preview.weekStart,
      createdAt: movedAt,
      sessionsShifted: preview.shifted.length,
    },
  ];
  const movedLabel = `${preview.shifted.length} bloc${preview.shifted.length === 1 ? "" : "s"} planifié${preview.shifted.length === 1 ? "" : "s"}`;
  return {
    profile,
    weekStart: preview.weekStart,
    moved: preview.shifted.length,
    detail: `Semaine du ${preview.weekStart} mise au repos : ${movedLabel} décalé${preview.shifted.length === 1 ? "" : "s"} de 7 jours. Les séances déjà réalisées et leurs résultats restent inchangés.`,
  };
}
