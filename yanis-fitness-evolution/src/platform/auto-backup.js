import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { isAndroid } from "./native.js";
import { withoutServiceKeys } from "../store/storage.js";
import { today } from "../engine/utils.js";
import { BACKUP_FOLDER, backupDue, backupName, backupsToDelete, backupWeight } from "../engine/auto-backup.js";
const KEY = "yfe-auto-backup";
let running = false;
export function lastAutoBackup() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch (e) {
    return null;
  }
}
function remember(info) {
  try {
    localStorage.setItem(KEY, JSON.stringify(info));
  } catch (e) {}
  globalThis.dispatchEvent?.(new Event("yfe-auto-backup"));
}
const folder = { directory: Directory.Documents };
async function write(name, data) {
  await Filesystem.writeFile({
    ...folder,
    path: `${BACKUP_FOLDER}/${name}`,
    data,
    encoding: Encoding.UTF8,
    recursive: true,
  });
  // Relue avant d'être annoncée comme faite.
  const info = await Filesystem.stat({ ...folder, path: `${BACKUP_FOLDER}/${name}` });
  if (!info.size) throw new Error("Fichier vide.");
}
/** Écrit Documents/Yanis Fitness/sauvegarde-AAAA-MM-JJ.json, sans rien demander. */
export async function autoBackup(state, { force = false } = {}) {
  if (!isAndroid() || running || !state) return null;
  const day = today(),
    last = lastAutoBackup();
  if (!force && !backupDue(state, last, day)) return null;
  running = true;
  try {
    const data = JSON.stringify({ ...withoutServiceKeys(state), exportedAt: new Date().toISOString() });
    let name = last?.day === day && last.name ? last.name : backupName(day);
    try {
      await write(name, data);
    } catch (e) {
      // Un fichier du même nom peut appartenir à une ancienne installation :
      // Android interdit d'y toucher, on écrit donc à côté.
      name = backupName(day, new Date().toTimeString().slice(0, 8).replace(/:/g, ""));
      await write(name, data);
    }
    const info = { day, name, at: Date.now(), weight: backupWeight(state), ok: true };
    remember(info);
    try {
      const { files } = await Filesystem.readdir({ ...folder, path: BACKUP_FOLDER });
      for (const old of backupsToDelete(files.map((f) => f.name)))
        await Filesystem.deleteFile({ ...folder, path: `${BACKUP_FOLDER}/${old}` }).catch(() => {});
    } catch (e) {}
    return info;
  } catch (e) {
    remember({ ...(last || {}), ok: false, failedAt: Date.now() });
    return { ok: false };
  } finally {
    running = false;
  }
}
