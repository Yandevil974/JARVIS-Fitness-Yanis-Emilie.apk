import { FOOD, legacy } from "../data/library.js";
import { num, round, clamp, today, parseDate, monday, dayDiff, addDays, norm } from "./utils.js";
import { phaseAt, programActive } from "./program-phase.js";

// ————— Repas du programme de Claude : trois repas et une collation —————
export const MEALS = [
  { name: "Petit-déjeuner", p: 0.25, g: 0.26, f: 0.25 },
  { name: "Déjeuner", p: 0.31, g: 0.33, f: 0.31 },
  { name: "Collation", p: 0.16, g: 0.14, f: 0.17 },
  { name: "Dîner", p: 0.28, g: 0.27, f: 0.27 },
];
const pick = (id, name, i) => (legacy[id].REPAS_JOURS[Object.keys(legacy[id].REPAS_JOURS).find((k) => k.includes(name))]?.[i] || []).map(([f]) => f);
export const DEFAULT_MENUS = [0, 1, 2].map((i) => [pick("elite", "Petit", i), pick("elite", "🍗 Déjeuner", i), pick("elite", "Collation", i), pick("elite", "Dîner", i)]);
const FAMILIES = {
  poisson: /saumon|thon|sardine|poisson|crevette/, "fruits de mer": /crevette/, crustace: /crevette/, porc: /porc|jambon/, cochon: /porc|jambon/,
  lait: /yaourt|fromage|skyr|cottage|whey|chocolat/, lactose: /yaourt|fromage|skyr|cottage|whey|chocolat/, gluten: /pates|pain|avoine|semoule|muesli/, ble: /pates|pain|semoule|muesli/,
  arachide: /cacahuete/, cacahuete: /cacahuete/, noix: /noix|amande/, coque: /noix|amande/, viande: /poulet|dinde|boeuf|porc|jambon/, soja: /tofu/, oeuf: /oeuf/, legumineuse: /lentille|haricots rouges|pois chiche/, fruit: /banane|pomme$|orange|kiwi|ananas|mangue|papaye|fraise|litchi/,
};
/** Vrai si l'aliment est dans ce que la personne ne mange pas. Au moindre doute, on l'écarte. */
export function avoidedFood(food, avoid) {
  const a = norm(avoid || "").replace(/œ/g, "oe"), f = norm(food).replace(/œ/g, "oe");
  if (!a) return false;
  if (Object.entries(FAMILIES).some(([k, re]) => a.includes(k) && re.test(f))) return true;
  const words = a.split(/[^a-z0-9]+/).filter((x) => x.length > 3).map((x) => x.replace(/s$/, ""));
  return f.split(/[^a-z0-9]+/).some((x) => x.length > 2 && words.includes(x.replace(/s$/, "")) && !["cuit", "nature", "blanc", "complet", "maigre", "huile"].includes(x));
}
function lastWeight(p) {
  return [...p.measurements].filter((m) => m.weight != null).sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.weight ?? num(p.user.weight);
}
/** Besoins du jour : phase de Claude, dernier poids noté, et plus de glucides les jours de musculation. */
function programTargets(p, date, phase, strengthDays = null) {
  const w = lastWeight(p), age = num(p.user.age), height = num(p.user.height), sex = p.user.sex || (p.id === "elite" ? "male" : "female");
  if (!w || !age || !height || age < 18) return null;
  const bmr = 10 * w + 6.25 * height - 5 * age + (sex === "female" ? -161 : 5), n = phase.week.length;
  const tdee = Math.round(bmr * (p.id === "elite" ? (n >= 5 ? 1.7 : n === 4 ? 1.625 : 1.55) : p.nutrition.activityFactor || 1.5));
  // Une pause acceptée au bilan (maintien) coupe la sèche dans l'assiette aussi.
  const held = (p.coachPlan?.extra || []).some((e) => e.kind === "maintain" && date >= e.from && date <= e.to);
  const mean = p.nutrition.manualCalories || Math.max(bmr, tdee * (1 + (held ? Math.max(0, phase.kcal) : phase.kcal) / 100));
  const days = strengthDays || phase.week.filter((d) => d.ex.length).map((d) => d.day), k = days.length;
  const lifting = strengthDays ? days.includes(dayDiff(date, monday(date))) : (p.plan?.sessions || []).some((s) => s.date === date && s.type === "strength" && s.status !== "superseded");
  const shift = k > 0 && k < 7 ? (lifting ? 0.06 : (-0.06 * k) / (7 - k)) : 0;
  const calories = Math.round(Math.max(bmr, mean * (1 + Math.max(-0.12, shift))));
  const protein = round(w * phase.protein), fat = round(w * phase.fat);
  return { bmr: Math.round(bmr), tdee, calories, protein, fat, carbs: round(Math.max(60, (calories - protein * 4 - fat * 9) / 4)), weight: w, mean: Math.round(mean), adjustment: calories - tdee, lifting, phaseName: phase.name };
}
// Des portions qu'on peut vraiment mettre dans une assiette.
/** Les aliments d'un repas, après les choix de la personne (repas changé, aliment remplacé). */
function chosenFoods(p, date, mealName, foods) {
  const own = p.nutrition.mealEdits?.[date]?.[mealName], list = own?.length ? own : foods;
  const swaps = (p.nutrition.swaps || []).filter((s) => FOOD[s.to] && (!s.date || s.date === date));
  return [...new Set(own?.length ? list : list.map((f) => (swaps.find((s) => s.from === f && s.date) || swaps.find((s) => s.from === f))?.to || f))].filter((f) => FOOD[f]);
}
const LIMITS = { prot: [40, 220], glu: [30, 350], lip: [5, 30], leg: [150, 150], fruit: [120, 240] };
const PORTIONS = {
  "Whey protéine": [20, 40], "Œufs entiers": [60, 240], "Blancs d'œufs": [60, 250], "Fromage blanc 0 %": [100, 300], "Yaourt grec nature": [100, 300], "Skyr nature": [100, 300], "Cottage cheese": [80, 250],
  "Pain complet": [30, 160], "Pain aux céréales": [30, 160], "Flocons d'avoine": [30, 120], "Muesli sans sucre ajouté": [30, 120], "Galettes de riz": [10, 60], "Chocolat noir 70 %": [10, 30], "Huile d'olive": [5, 20], "Huile de colza": [5, 20], "Avocat": [40, 120], "Pommes de terre": [80, 450],
};
const limits = (food) => PORTIONS[food] || LIMITS[FOOD[food].cat];
const EXTRA_CARBS = ["Flocons d'avoine", "Banane", "Pain complet", "Galettes de riz", "Riz basmati cuit"];
function programMeals(p, date, targets, spec, avoid) {
  const day = dayDiff(date, monday(date)), menu = spec.menus[(day + (p.nutrition.variant || 0)) % 7];
  const meals = MEALS.map((m, i) => {
    const rows = [], want = { p: targets.protein * m.p, g: targets.carbs * m.g, f: targets.fat * m.f };
    const foods = chosenFoods(p, date, m.name, menu[i]).filter((x) => !avoidedFood(x, avoid));
    const order = ["leg", "fruit", "prot", "glu", "lip"], byCat = (c) => foods.filter((x) => FOOD[x].cat === c);
    for (const c of order) {
      const same = byCat(c);
      same.forEach((food, k) => {
        const f = FOOD[food], got = foodTotal(rows), macro = c === "prot" ? "p" : c === "lip" ? "f" : "g", [lo, hi] = limits(food);
        let grams = c === "leg" ? 150 : c === "fruit" ? 120 : Math.max(0, want[macro] - got[macro]) / (same.length - k) / Math.max(0.01, f[macro] / 100);
        grams = clamp(Math.round(grams / 5) * 5, lo, hi);
        rows.push({ food, grams });
      });
    }
    return { name: m.name, rows: foods.map((x) => rows.find((r) => r.food === x)) };
  });
  // Dernier réglage sur les féculents, pour tomber près du total voulu.
  const rowsOf = () => meals.flatMap((m) => m.rows), gapOf = () => targets.calories - foodTotal(rowsOf()).cal;
  const tune = (rows) => {
    for (let i = 0; i < 4; i++) {
      const gap = gapOf(), free = rows.filter((r) => { const [lo, hi] = limits(r.food); return gap > 0 ? r.grams < hi : r.grams > lo; });
      if (Math.abs(gap) < 40 || !free.length) break;
      for (const r of free) r.grams = clamp(Math.round((r.grams + gap / free.length / (FOOD[r.food].cal / 100)) / 5) * 5, ...limits(r.food));
    }
  };
  tune(rowsOf().filter((r) => FOOD[r.food].cat === "glu"));
  // Encore loin du compte : un complément dans la collation, puis au petit-déjeuner, plutôt que des assiettes énormes.
  for (const i of [2, 0, 2, 0]) {
    const gap = gapOf();
    if (gap < 120) break;
    const food = EXTRA_CARBS.find((f) => !avoidedFood(f, avoid) && !meals[i].rows.some((r) => r.food === f) && (i === 2 || f !== "Riz basmati cuit"));
    if (!food) continue;
    const [lo, hi] = limits(food);
    meals[i].rows.push({ food, grams: clamp(Math.round(Math.min(gap, 350) / (FOOD[food].cal / 100) / 5) * 5, lo, hi) });
  }
  // Les féculents apportent aussi des protéines : on allège la viande plutôt que de dépasser largement.
  const over = foodTotal(rowsOf()).p - targets.protein * 1.08, meat = rowsOf().filter((r) => FOOD[r.food].cat === "prot"), had = foodTotal(meat).p;
  if (over > 0 && had > 0) for (const r of meat) r.grams = Math.max(limits(r.food)[0], Math.round((r.grams * Math.max(0.55, 1 - over / had)) / 5) * 5);
  tune(rowsOf().filter((r) => ["glu", "lip"].includes(FOOD[r.food].cat)));
  const all = rowsOf();
  for (const m of meals) m.total = foodTotal(m.rows);
  return { meals, total: foodTotal(all), targets };
}
/** Courses de la semaine, regroupées. Les aliments « cuits » sont pesés cuits. */
export function shoppingList(p, date = today()) {
  const start = monday(date), sum = {};
  for (let i = 0; i < 7; i++) for (const m of generateMeals(p, addDays(start, i), p.nutrition.variant || 0)?.meals || []) for (const r of m.rows) sum[r.food] = (sum[r.food] || 0) + r.grams;
  const names = { prot: "Protéines", glu: "Féculents", leg: "Légumes", fruit: "Fruits", lip: "Bonnes graisses" };
  return Object.entries(names).map(([cat, name]) => ({ name, items: Object.entries(sum).filter(([f]) => FOOD[f]?.cat === cat).sort((a, b) => b[1] - a[1]) })).filter((g) => g.items.length);
}
export function nutritionTargets(p, date = today(), phase = null) {
  const now = phase || (programActive(p) ? phaseAt(p, date) : null);
  if (now) return programTargets(p, date, now);
  if (p.id === "elite" && p.nutrition.useSourceFormula) {
    const w = num(p.user.weight),
      age = num(p.user.age),
      height = num(p.user.height);
    if (!w || !age || !height || age < 18) return null;
    const base = 10 * w + 6.25 * height - 5 * age + 5,
      f = p.user.frequency >= 5 ? 1.7 : p.user.frequency === 4 ? 1.625 : 1.55,
      tdee = Math.round(base * f),
      phase = p.nutrition.legacyPhase || "maintien";
    const factor =
      phase === "surplus"
        ? p.user.goal === "strength"
          ? 1.08
          : 1.12
        : phase === "deficit"
          ? 0.82
          : phase === "recomp"
            ? 1
            : 1.02;
    const calories =
      p.nutrition.manualCalories ||
      Math.round(tdee * factor + (p.nutrition.legacyAdjustment || 0));
    const protein = round(
        w * (p.user.goal === "cut" || phase === "recomp" ? 2.2 : 2),
        1,
      ),
      fat = round(w, 1),
      carbs = Math.max(60, Math.round((calories - protein * 4 - fat * 9) / 4));
    return {
      bmr: Math.round(base),
      tdee,
      calories,
      protein,
      fat,
      carbs,
      weight: w,
      adjustment: calories - tdee,
      sourceFormula: true,
      formulaLabel:
        "Formule du HTML Élite : Mifflin avec coefficient masculin, poids de départ et activité source.",
    };
  }
  const weight =
    [...p.measurements]
      .filter((m) => m.weight != null)
      .sort((a, b) => a.date.localeCompare(b.date))
      .at(-1)?.weight ?? num(p.user.weight);
  const age = num(p.user.age),
    height = num(p.user.height),
    sex = p.user.sex;
  if (
    !weight ||
    !age ||
    !height ||
    !["female", "male"].includes(sex) ||
    age < 18
  )
    return null;
  const bmr =
    10 * weight + 6.25 * height - 5 * age + (sex === "female" ? -161 : 5);
  const tdee = Math.round(bmr * (p.nutrition.activityFactor || 1.5));
  const adjustment =
    p.user.goal === "cut" ? -250 : p.user.goal === "hypertrophy" ? 200 : 0;
  const auto = Math.round(Math.max(bmr, tdee + adjustment));
  const calories = p.nutrition.manualCalories || auto;
  const protein = round(weight * 1.8),
    fat = round(weight * 0.9),
    carbs = round(Math.max(0, (calories - protein * 4 - fat * 9) / 4));
  return {
    bmr: Math.round(bmr),
    tdee,
    calories,
    protein,
    fat,
    carbs,
    weight,
    adjustment: calories - tdee,
  };
}
export function foodTotal(rows) {
  return rows.reduce(
    (a, r) => {
      const f = FOOD[r.food] || r.macros;
      if (!f) return a;
      const scale = r.grams / 100;
      return {
        cal: a.cal + f.cal * scale,
        p: a.p + f.p * scale,
        g: a.g + f.g * scale,
        f: a.f + f.f * scale,
      };
    },
    { cal: 0, p: 0, g: 0, f: 0 },
  );
}
export function generateMeals(p, date = today(), variant = 0, preview = null) {
  const spec = preview?.spec || (programActive(p) && phaseAt(p, date) ? p.coachPlan.program.spec : null);
  if (spec) {
    const t = programTargets(p, date, preview?.phase || phaseAt(p, date), preview?.strengthDays || null);
    return t && programMeals(p, date, t, spec, p.coachPlan?.wishes?.avoid);
  }
  const targets = nutritionTargets(p, date);
  if (!targets) return null;
  const pattern = (Math.floor(parseDate(date).getTime() / 864e5) + variant) % 3;
  const meals = legacy[p.id].REPAS_CREUX.map((m, i) => {
    const base = legacy[p.id].REPAS_JOURS[m.nom][pattern], list = chosenFoods(p, date, m.nom.replace(/^\S+\s*/, ""), base.map(([f]) => f)).map((f) => [f, base.find(([x]) => x === f)?.[1] || FOOD[f].cat]);
    const rows = [];
    const target = {
      p: targets.protein * m.pP,
      g: targets.carbs * m.pG,
      f: targets.fat * m.pL,
    };
    for (const [food, category] of list) {
      const f = FOOD[food];
      if (!f) continue;
      const current = foodTotal(rows);
      const macro = category === "prot" ? "p" : category === "lip" ? "f" : "g";
      let grams;
      if (category === "leg") grams = 150;
      else if (category === "fruit") grams = 120;
      else
        grams = clamp(
          Math.round(
            Math.max(0, target[macro] - current[macro]) /
              Math.max(0.01, f[macro] / 100) /
              5,
          ) * 5,
          category === "lip" ? 5 : 30,
          category === "lip" ? 30 : 350,
        );
      rows.push({ food, grams });
    }
    return { name: m.nom.replace(/^\S+\s*/, ""), rows, total: foodTotal(rows) };
  });
  return { meals, total: foodTotal(meals.flatMap((m) => m.rows)), targets };
}
export function heartZones(p) {
  const age = num(p.user.age);
  if (!age || age < 18) return null;
  const max = Math.round(208 - 0.7 * age);
  return {
    max,
    estimated: true,
    zones: [
      ["Récupération", 0.5, 0.6],
      ["Endurance douce", 0.6, 0.7],
      ["Modéré", 0.7, 0.8],
      ["Soutenu", 0.8, 0.9],
      ["Très intense", 0.9, 1],
    ].map(([name, lo, hi], i) => ({
      name,
      zone: i + 1,
      min: Math.round(max * lo),
      max: Math.round(max * hi),
    })),
  };
}
