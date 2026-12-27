// Deux photos comparables : même vue, réelles, datées, dans l’ordre. Tout reste sur le téléphone.
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
export function compatiblePhotos(before, after) {
  if (!before || !after || before.id === after.id) return false;
  return !before.simulated && !after.simulated && !before.needsDate && !after.needsDate &&
    ["face", "profil", "dos"].includes(before.view) && before.view === after.view &&
    isDate(before.date) && isDate(after.date) && before.date < after.date &&
    /^data:image\/(jpeg|png|webp);base64,/i.test(before.data || "") &&
    /^data:image\/(jpeg|png|webp);base64,/i.test(after.data || "");
}
export function previousComparable(photos, photo) {
  return [...photos].filter((old) => compatiblePhotos(old, photo)).sort((a, b) => b.date.localeCompare(a.date))[0] || null;
}
