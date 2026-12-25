// Sauvegarde automatique : quand la faire, sous quel nom, et lesquelles garder.
export const BACKUP_FOLDER = "Yanis Fitness";
export const BACKUP_KEEP = 7;
const NAME = /^sauvegarde-(\d{4}-\d{2}-\d{2})(?:-(\d{6}))?\.json$/;
const count = (v) => (Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0);
/** Vrai volume de données personnelles : une appli vide ne remplace jamais une sauvegarde. */
export function backupWeight(state) {
  return Object.values(state?.profiles || {}).reduce(
    (n, p) =>
      n +
      ["sessions", "activities", "measurements", "photos", "forceTests", "checkIns", "teamReviews"].reduce(
        (m, key) => m + count(p?.[key]),
        count(p?.nutrition?.logs),
      ),
    0,
  );
}
/** Une fois par jour, puis à chaque nouvelle donnée importante de la journée. */
export function backupDue(state, last, day) {
  const weight = backupWeight(state);
  if (!weight) return false;
  return !last || last.day !== day || last.weight !== weight;
}
export const backupName = (day, suffix = "") => `sauvegarde-${day}${suffix ? "-" + suffix : ""}.json`;
/** Fichiers à effacer : uniquement les nôtres, au-delà des plus récents. */
export function backupsToDelete(names, keep = BACKUP_KEEP) {
  const ours = names.filter((n) => NAME.test(n)).sort().reverse();
  const days = [...new Set(ours.map((n) => n.match(NAME)[1]))].slice(0, keep);
  return ours.filter((n) => !days.includes(n.match(NAME)[1]));
}
