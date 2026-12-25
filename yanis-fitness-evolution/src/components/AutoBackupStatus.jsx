import React, { useEffect, useState } from "react";
import { useApp } from "../store/AppContext.jsx";
import { Panel, Button, Icon } from "./ui.jsx";
import { isAndroid } from "../platform/native.js";
import { autoBackup, lastAutoBackup } from "../platform/auto-backup.js";
import { BACKUP_FOLDER, BACKUP_KEEP } from "../engine/auto-backup.js";
export default function AutoBackupStatus() {
  const { state, notify } = useApp();
  const [last, setLast] = useState(lastAutoBackup);
  useEffect(() => {
    const refresh = () => setLast(lastAutoBackup());
    addEventListener("yfe-auto-backup", refresh);
    return () => removeEventListener("yfe-auto-backup", refresh);
  }, []);
  if (!isAndroid()) return null;
  const when = last?.at
    ? new Date(last.at).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
    : null;
  async function now() {
    const r = await autoBackup(state, { force: true });
    if (r?.ok) notify("Sauvegarde enregistrée.");
    else notify("La sauvegarde n’a pas pu être écrite. Utilisez « Exporter la sauvegarde JSON ».", "error");
  }
  return (
    <Panel className="auto-backup">
      <h2>
        <Icon name="DatabaseBackup" size={22} /> Sauvegarde automatique
      </h2>
      <p role="status">
        {last?.failedAt && !last.ok
          ? "La dernière sauvegarde automatique a échoué. "
          : ""}
        {when
          ? `Dernière copie : ${when}, dans Documents › ${BACKUP_FOLDER}.`
          : "La première copie se fera dès que vous aurez une donnée enregistrée."}
      </p>
      <p>
        Une copie par jour, mise à jour à chaque séance ; les {BACKUP_KEEP} derniers jours
        sont gardés. Ces fichiers restent sur le téléphone même si vous désinstallez
        l’application. Ils contiennent vos données personnelles, photos comprises.
      </p>
      <p>
        <strong>Vers la tablette :</strong> touchez « Exporter la sauvegarde JSON »,
        envoyez le fichier à la tablette, puis là-bas « Choisir une sauvegarde ». Elle
        remplace ce qui s’y trouve.
      </p>
      <Button variant="secondary" icon="Save" onClick={now}>
        Sauvegarder maintenant
      </Button>
    </Panel>
  );
}
