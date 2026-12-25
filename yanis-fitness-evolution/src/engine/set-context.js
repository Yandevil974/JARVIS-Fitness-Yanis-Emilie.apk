// Conditions dans lesquelles un exercice est fait. Une charge ne se compare
// qu'à la même charge faite dans les mêmes conditions : en enchaînement, ou après
// d'autres exercices du même muscle, il est normal de porter moins lourd.
import { exerciseById } from "../data/library.js";
import { sourceBlocks } from "./workout-flow.js";

const FAMILY = { epA: "ep", epL: "ep", epP: "ep", fes: "fes", moy: "fes", abs: "abs", tra: "abs" };
const family = (id) => { const m = exerciseById(id)?.muscle; return FAMILY[m] || m; };
const worked = (e) => (e.sets || []).some((s) => s.completed);
const isDrop = (e) => /drop\s*-?\s*set|d[ée]gressi/i.test(`${e.sourceNote || ""}`) || /\//.test(e.repScheme || "");

/**
 * "seul"            séries classiques, muscle frais
 * "apres"           séries classiques, après un autre exercice du même muscle
 * "enchaine-2/3"    2e exercice d'un enchaînement de 3
 * suivi de "-drop"  séries dégressives
 * Chaîne vide : conditions inconnues (vieilles séances sans temps de repos).
 */
export function exerciseContext(session, index) {
  const all = session?.exercises || [], e = all[index];
  if (!e) return "";
  const tagged = all.every((x) => x.blockIndex != null);
  if (!tagged && !all.some((x) => x.rest > 0)) return all.length === 1 ? "seul" : "";
  const blocks = tagged ? all : sourceBlocks(all);
  // Séance faite : seuls les exercices réellement réalisés comptent dans l'enchaînement.
  const done = !!session.status && ["completed", "partial"].includes(session.status);
  const real = blocks.map((x, i) => ({ x, i })).filter(({ x, i }) => i === index || !done || worked(x));
  const chain = real.filter(({ x }) => x.blockIndex === blocks[index].blockIndex);
  const drop = isDrop(e) ? "-drop" : "";
  if (chain.length > 1) return `enchaine-${chain.findIndex(({ i }) => i === index) + 1}/${chain.length}${drop}`;
  const mine = family(e.exerciseId);
  const after = real.some(({ x, i }) => i < index && family(x.exerciseId) === mine);
  return `${after ? "apres" : "seul"}${drop}`;
}
export const isChained = (context) => /^enchaine/.test(context || "");
export function contextLabel(context) {
  if (!context) return "";
  const drop = /-drop$/.test(context) ? ", en dégressif" : "";
  if (isChained(context)) return `en enchaînement${drop}`;
  return /^apres/.test(context) ? `après un autre exercice${drop}` : `en séries classiques${drop}`;
}
