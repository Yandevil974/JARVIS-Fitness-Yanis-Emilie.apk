// Les phases datées du programme fait par Claude. Petit module à part : le coach,
// les repas et l'écran lisent tous la même source.
import { today, addDays } from "./utils.js";

export const programActive = (p) => p?.plan?.source === "claude" && !!p.coachPlan?.program?.spec;
export function programPhases(p) {
  if (!programActive(p)) return [];
  const { spec, start } = p.coachPlan.program;
  let from = start;
  return spec.phases.map((x, i) => {
    const to = addDays(from, x.weeks * 7 - 1), out = { ...x, index: i, from, to };
    from = addDays(to, 1);
    return out;
  });
}
export const phaseAt = (p, date = today()) => programPhases(p).find((x) => date >= x.from && date <= x.to) || null;
