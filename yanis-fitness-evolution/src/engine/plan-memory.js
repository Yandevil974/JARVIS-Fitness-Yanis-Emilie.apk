import { today } from "./utils.js";
/** Immutable historical schedules, without silently evicting older cycles. */
/** `from` : à partir de cette date, les séances prévues sont mises de côté et peuvent être reprises. */
export function archivePlan(p, { from = null, shelf = null } = {}) {
  if (!p.plan) return;
  const old = structuredClone(p.plan);
  old.archivedAt = Date.now();
  const now = shelf?.at || today();
  old.archivedDate = now;
  if (shelf) old.shelf = shelf;
  else delete old.shelf;
  old.sessions = old.sessions.map((s) =>
    s.status === "planned" && s.date >= now
      ? { ...s, status: "superseded", ...(from && s.date >= from ? { shelved: true } : {}) }
      : s,
  );
  p.archivedPlans = [
    ...(p.archivedPlans || []).filter((x) => x.id !== old.id),
    old,
  ];
}
export function plannedSessions(p, { includeSuperseded = false } = {}) {
  const map = new Map();
  for (const plan of [...(p.archivedPlans || []), p.plan].filter(Boolean))
    for (const s of plan.sessions || []) {
      if (!includeSuperseded && s.status === "superseded") continue;
      map.set(s.id, s);
    }
  return [...map.values()].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      (a.time || "").localeCompare(b.time || ""),
  );
}
export function findPlanned(p, id) {
  return [p.plan, ...(p.archivedPlans || [])]
    .filter(Boolean)
    .flatMap((x) => x.sessions)
    .find((s) => s.id === id);
}
export function completePlanned(p, id, status, date) {
  const s = findPlanned(p, id);
  if (!s) return;
  if (s.date !== date) {
    s.originalDate = s.originalDate || s.date;
    s.date = date;
  }
  s.status = status;
  s.performedDate = date;
}
