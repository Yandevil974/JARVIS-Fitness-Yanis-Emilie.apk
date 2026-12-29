// Un cardio lancé à la voix : ses mots, une durée, et le chrono guidé que YANIS raconte.
import { intervalSteps } from "./timer.js";
import { sourcePool } from "./source-schedule.js";
import { num, norm } from "./utils.js";

export function voiceCardio(p, { kind = "", minutes = null, level = null } = {}) {
  const s = norm(kind), water = /piscine|nage|natation|aqua/.test(s), m = Math.trunc(num(minutes) || 0);
  if (minutes != null && (m < 5 || m > 120)) return { error: "Je lance un cardio de 5 à 120 minutes." };
  if (water) {
    if (!p.equipment.includes("pool")) return { error: "La piscine n'est pas dans ton matériel." };
    const id = /tabata/.test(s) ? "aquatabata" : /hiit/.test(s) ? "aquahiit" : /sprint/.test(s) ? "sprint" : /endurance/.test(s) ? "endurance" : /recup|doux|leger/.test(s) ? "recovery" : "interval";
    const x = sourcePool(p, id, Math.max(0, Math.min(2, Math.trunc(num(level) ?? 0))));
    if (!x.steps.length) return { error: "Je n'ai pas cette séance de piscine." };
    return { steps: x.steps.map((r) => ({ name: String(r[0]), seconds: Math.max(1, Math.round(Number(r[1]))), pattern: "swim" })), meta: { type: /aqua/.test(id) ? "aqua" : "swim", name: x.name } };
  }
  const name = /course|courir|footing|tapis/.test(s) ? "Course" : /marche/.test(s) ? "Marche" : /velo/.test(s) ? "Vélo" : /rameur/.test(s) ? "Rameur" : /ellipt/.test(s) ? "Elliptique" : "Cardio";
  if (/tabata|hiit|interval|fraction/.test(s)) {
    const tabata = /tabata/.test(s), total = (m || (tabata ? 8 : 20)) * 60, warm = Math.min(180, Math.round(total * 0.2)), cool = Math.min(120, Math.round(total * 0.15)), work = tabata ? 20 : 30, rest = tabata ? 10 : 30;
    const rounds = Math.max(1, Math.min(64, Math.floor((total - warm - cool) / (work + rest))));
    return { steps: intervalSteps({ work, rest, rounds, warmup: warm, cooldown: cool, movements: [`${name}, effort maîtrisé`] }), meta: { type: "hiit", name: tabata ? "Tabata" : `HIIT ${name === "Cardio" ? "" : name.toLowerCase()}`.trim(), rounds, work, rest } };
  }
  const total = (m || 30) * 60, warm = Math.min(180, Math.round(total * 0.2)), cool = Math.min(120, Math.round(total * 0.15)), easy = /recup|doux|leger/.test(s);
  return {
    steps: [{ name: "Échauffement progressif", seconds: warm, pattern: "walk" }, { name: `${name}, ${easy ? "allure très facile" : "endurance douce"}`, seconds: total - warm - cool, pattern: "walk" }, { name: "Retour au calme", seconds: cool, pattern: "breathe" }],
    meta: { type: "cardio", name, mode: easy ? "recovery" : "endurance" },
  };
}
