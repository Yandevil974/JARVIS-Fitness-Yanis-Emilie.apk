// Pont avec YANIS : résumé du jour, volontairement sans valeur personnelle.
// Jamais de photo, de poids, de mensuration, de journal alimentaire ni de texte libre :
// des noms de séances, des statuts, des nombres de jours et le plan de repas prévu
// (ce que l'appli propose de manger, jamais ce qui a été consommé).
import { eventsForDay, nextTrainingEvent } from "./schedule-events.js";
import { dailyBrief } from "./daily-brief.js";
import { coachFindings } from "./coach.js";
import { today } from "./utils.js";
import { parseCoachCommand } from "./coach-voice.js";
import { generateMeals } from "./nutrition.js";

export const BRIDGE_VERSION = 1;
const DAY = 86400000;
const clean = (v, n = 80) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const validDate = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d + "T00:00:00Z"));
export function daysBetween(from, to) {
  if (!validDate(from) || !validDate(to)) return null;
  return Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / DAY);
}
function latestDate(list, accept = () => true) {
  const dates = (list || [])
    .filter((r) => r && !r.needsDate && !r.simulated && validDate(r.date) && accept(r))
    .map((r) => r.date)
    .sort();
  return dates.length ? dates[dates.length - 1] : null;
}
function setsOf(workout) {
  let done = 0, total = 0, exDone = 0;
  for (const e of workout.exercises || []) {
    const d = (e.sets || []).filter((s) => s.completed).reduce((n, s) => n + (s.count || 1), 0);
    const t = Math.max(0, Number(e.targetSets) || 0);
    done += Math.min(d, t || d);
    total += t;
    if (t > 0 && d >= t) exDone++;
  }
  return { done, total, exDone };
}
function plusDays(date, n) {
  return new Date(Date.parse(date + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
}
// Plan de repas prévu pour aujourd'hui et les deux jours suivants (YANIS lit celui de la veille au soir).
export function mealPlans(p, now) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const date = plusDays(now, i);
    try {
      const g = generateMeals(p, date, p.nutrition?.variant || 0);
      if (!g || !g.meals?.length) continue;
      out.push({
        date,
        kcal: Math.round(g.total.cal),
        meals: g.meals.map((m) => ({
          name: clean(m.name, 40),
          kcal: Math.round(m.total.cal),
          items: m.rows.map((r) => [clean(r.food, 40), Math.round(r.grams)]),
        })),
      });
    } catch (e) {}
  }
  return out;
}
export function buildSummary(p, now = today(), at = Date.now()) {
  if (!p) return { v: BRIDGE_VERSION, at, ready: false };
  const events = eventsForDay(p, now)
    .filter((e) => e.status !== "superseded" && e.type !== "rest")
    .slice(0, 6)
    .map((e) => ({
      name: clean(e.name || "Séance"),
      status: ["planned", "completed", "partial", "missed", "inProgress"].includes(e.status) ? e.status : "planned",
      time: /^\d{2}:\d{2}$/.test(e.time || "") ? e.time : null,
    }));
  const nxt = nextTrainingEvent(p, now);
  const w = p.workout;
  const sets = w ? setsOf(w) : null;
  const weighIn = latestDate(p.measurements, (r) => typeof r.weight === "number" && r.weight > 0);
  const photo = latestDate(p.photos);
  const checkIn = p.checkIns?.[now];
  let reminders = [], findings = [];
  try { reminders = dailyBrief(p, now).reminders.map((r) => clean(r.label, 60)); } catch (e) {}
  try {
    findings = coachFindings(p, now).slice(0, 5).map((f) => ({
      title: clean(f.title, 90),
      severity: ["high", "medium", "low"].includes(f.severity) ? f.severity : "low",
    }));
  } catch (e) {}
  return {
    v: BRIDGE_VERSION,
    ready: true,
    at,
    date: now,
    profile: clean(p.user?.name || p.id, 40),
    today: events,
    next: nxt ? { name: clean(nxt.name || "Séance"), date: validDate(nxt.date) ? nxt.date : null, time: /^\d{2}:\d{2}$/.test(nxt.time || "") ? nxt.time : null } : null,
    workout: w
      ? { active: true, name: clean(w.name || "Séance"), exercisesTotal: (w.exercises || []).length, exercisesDone: sets.exDone, setsDone: sets.done, setsTotal: sets.total, stopped: !!w.safetyStop }
      : { active: false },
    timer: p.timer ? { type: clean(p.timer.meta?.type, 20), done: !!p.timer.done, paused: !!p.timer.paused } : null,
    checkInToday: !!checkIn,
    painToday: !!checkIn?.painReported,
    nutritionToday: (p.nutrition?.logs || []).some((l) => l.date === now),
    daysSinceWeighIn: weighIn ? daysBetween(weighIn, now) : null,
    daysSincePhoto: photo ? daysBetween(photo, now) : null,
    reminders,
    findings,
    mealPlans: mealPlans(p, now),
  };
}
// Commandes acceptées depuis YANIS. Liste fermée : rien qui efface ou termine.
export const PAGES = ["dashboard", "jarvis", "force", "training", "program", "progress", "coach", "cardio", "recovery", "team", "nutrition", "profile"];
export function parseCommand(url) {
  let u;
  try { u = new URL(String(url)); } catch (e) { return null; }
  if (u.protocol !== "yanisfit:" || u.hostname !== "cmd") return null;
  const name = u.pathname.replace(/^\/+/, "");
  if (name === "start") return { type: "start" };
  if (name === "open") {
    const page = u.searchParams.get("page") || "dashboard";
    return PAGES.includes(page) ? { type: "open", page } : null;
  }
  if (name === "coach") return parseCoachCommand(u.searchParams);
  if (name === "say") {
    const text = clean(u.searchParams.get("text"), 300);
    return text ? { type: "say", text } : null;
  }
  return null;
}
