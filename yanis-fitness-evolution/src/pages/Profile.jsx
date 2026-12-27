import {
  makeProfileBackup,
  restoreProfile,
  restorationSummary,
} from "../store/restoration.js";
import WearablePanel from "../components/WearablePanel.jsx";
import AutoBackupStatus from "../components/AutoBackupStatus.jsx";
import {
  requestSystemNotifications,
  sendTestNotification,
  systemNotificationsSupported,
  systemNotificationPermission,
} from "../engine/notifications.js";
import { userProfile } from "../engine/validation.js";
import {
  archivePlan,
  findPlanned,
  completePlanned,
} from "../engine/plan-memory.js";
import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../store/AppContext.jsx";
import {
  PageHeading,
  SectionHeading,
  Panel,
  Tabs,
  Field,
  Input,
  Select,
  Button,
  Icon,
  Badge,
  Switch,
  Empty,
  ProgressBar,
} from "../components/ui.jsx";
import { EQUIPMENT, GOALS, MUSCLES } from "../data/library.js";
import { generatePlan } from "../engine/planner.js";
import {
  today,
  num,
  uid,
  download,
  numberLabel,
  dateLabel,
} from "../engine/utils.js";
import {
  parseImport,
  validateState,
  migrateLegacy,
  newProfile,
} from "../store/model.js";
import {
  exportState,
  exportHTMLBackup,
  storageDiagnostic,
  isStorageProtected,
  unlockStorage,
  exportRecoveryData,
} from "../store/storage.js";
import { exportPortable } from "../store/portable.js";
import { saveProblem } from "../store/save-status.js";
import { checkFullBackup } from "../store/check-backup.js";
import { estimate1RM } from "../engine/fitness.js";
export default function Profile() {
  const { p, tab, setTab } = useApp();
  const value = tab || "profile";
  return (
    <>
      <PageHeading
        eyebrow="VOTRE COACHING COMMENCE PAR VOUS"
        title="Un profil. Votre singularité."
        description="Deux espaces indépendants. Des préférences qui orientent vos séances."
      >
        <Badge color="mint" dot>
          PROFIL {p.id === "emilie" ? "ÉMILIE" : "YANIS"}
        </Badge>
      </PageHeading>
      <Tabs
        value={value}
        onChange={setTab}
        items={[
          ["profile", "Mon profil"],
          ["equipment", "Matériel & préférences"],
          ["goals", "Mes objectifs"],
          ["data", "Données & sauvegardes"],
        ]}
      />
      {value === "equipment" ? (
        <Equipment />
      ) : value === "goals" ? (
        <Goals />
      ) : value === "data" ? (
        <Data />
      ) : (
        <ProfileForm />
      )}
    </>
  );
}
function ProfileForm() {
  const { p, updateProfile, notify } = useApp();
  const [form, setForm] = useState(p.user);
  useEffect(() => setForm(p.user), [p.id]);
  const change = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const submit = (e) => {
    e.preventDefault();
    let user;
    try {
      user = { ...userProfile(form), sourceConfirmed: true };
    } catch (e) {
      notify(e.message, "error");
      return;
    }
    if (user.age != null && (user.age < 18 || user.age > 110)) {
      notify(
        "Cette version propose des repères pour les adultes. Renseignez un âge entre 18 et 110 ans.",
        "error",
      );
      return;
    }
    const replan =
      user.goal !== p.user.goal || user.frequency !== p.user.frequency;
    updateProfile((q) => {
      q.user = user;
      if (replan) {
        archivePlan(q);
        q.programDeferrals = [];
        q.plan = generatePlan(q, {
          frequency: user.frequency,
          weeks: q.plan?.weeks || 52,
          goal: user.goal,
          startDate: today(),
          source: q.plan?.source || "legacy",
        });
      }
    });
    notify(
      replan
        ? "Profil enregistré. Le futur programme a été adapté ; les séances passées sont conservées."
        : "Votre profil est enregistré.",
    );
  };
  return (
    <div className="profile-layout">
      <Panel className="profile-form">
        <SectionHeading
          title="Vos repères personnels"
          subtitle={
            p.id === "emilie" && !p.user.sourceConfirmed
              ? "Les valeurs préremplies viennent du fichier Émilie. Vérifiez-les avant de confirmer."
              : "Les champs inconnus peuvent rester vides."
          }
        />
        <form onSubmit={submit}>
          <div className="form-grid">
            <Field label="Prénom ou nom d’usage">
              <Input
                value={form.name}
                maxLength={60}
                onChange={(e) => change("name", e.target.value)}
                placeholder="Comment vous appeler ?"
              />
            </Field>
            <Field label="Âge">
              <Input
                type="number"
                min="18"
                max="110"
                value={form.age ?? ""}
                placeholder="ans"
                onChange={(e) => change("age", e.target.value)}
              />
            </Field>
            <Field label="Taille (cm)">
              <Input
                type="number"
                min="120"
                max="240"
                value={form.height ?? ""}
                onChange={(e) => change("height", e.target.value)}
                placeholder="cm"
              />
            </Field>
            <Field label="Poids de référence (kg)">
              <Input
                type="number"
                min="30"
                max="350"
                step=".1"
                value={form.weight ?? ""}
                onChange={(e) => change("weight", e.target.value)}
                placeholder="kg"
              />
            </Field>
            <Field label="Sexe utilisé pour les estimations nutritionnelles">
              <Select
                value={form.sex}
                onChange={(e) => change("sex", e.target.value)}
              >
                <option value="">Non renseigné · pas d’estimation</option>
                <option value="female">Féminin</option>
                <option value="male">Masculin</option>
              </Select>
            </Field>
            <Field label="Expérience d’entraînement">
              <Select
                value={form.level}
                onChange={(e) => change("level", e.target.value)}
              >
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="confirmed">Confirmé</option>
                <option value="advanced">Avancé</option>
                <option value="expert">Expert</option>
              </Select>
            </Field>
            <Field label="Objectif principal">
              <Select
                value={form.goal}
                onChange={(e) => change("goal", e.target.value)}
              >
                {Object.entries(GOALS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Séances par semaine">
              <Select
                value={form.frequency}
                onChange={(e) => change("frequency", e.target.value)}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} séance{n > 1 ? "s" : ""}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Poids cible éventuel (kg)">
              <Input
                type="number"
                min="30"
                max="350"
                step=".1"
                value={form.targetWeight ?? ""}
                onChange={(e) => change("targetWeight", e.target.value)}
              />
            </Field>
            <Field label="Incrément de charge disponible">
              <Select
                value={form.increment}
                onChange={(e) => change("increment", e.target.value)}
              >
                {[0.5, 1, 1.25, 2, 2.5, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} kg
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="info-line">
            <Icon name="Info" size={17} />
            <p>
              Changer l’objectif ou la fréquence recrée les séances futures du
              programme adaptatif. Les séances réalisées et le programme
              précédent sont conservés.
            </p>
          </div>
          <Button variant="primary" type="submit" icon="Check">
            Enregistrer mon profil
          </Button>
        </form>
      </Panel>
      <aside>
        <Panel className="identity-card">
          <div className="profile-avatar-large">
            {(p.user.name || "É").slice(0, 1).toUpperCase()}
          </div>
          <Badge color="mint">
            ESPACE {p.id === "elite" ? "YANIS" : "ÉMILIE"}
          </Badge>
          <h2>{p.user.name || "Votre profil Yanis"}</h2>
          <p>{GOALS[p.user.goal]}</p>
          <div className="identity-stats">
            <span>
              <strong>{p.sessions.length}</strong>séances
            </span>
            <span>
              <strong>{p.activities.length}</strong>activités
            </span>
            <span>
              <strong>{p.measurements.length}</strong>relevés
            </span>
          </div>
          <p className="small-subtitle">
            Ce profil ne partage ni historique, ni photos, ni préférences avec
            l’autre espace.
          </p>
        </Panel>
        <div className="safety-note">
          <Icon name="ShieldCheck" size={21} />
          <span>
            Ne renseignez que les données utiles au coaching. Elles restent sur
            cet appareil tant que vous ne les exportez pas.
          </span>
        </div>
      </aside>
    </div>
  );
}
function Equipment() {
  const { p, updateProfile, notify } = useApp();
  async function notifications(v) {
    if (!v) {
      updateProfile((q) => {
        q.preferences.notifications = false;
      });
      notify("Notifications système désactivées.");
      return;
    }
    const result = await requestSystemNotifications();
    if (!result.ok) {
      updateProfile((q) => {
        q.preferences.notifications = false;
      });
      notify(result.message, "info");
      return;
    }
    updateProfile((q) => {
      q.preferences.notifications = true;
    });
    notify(
      "Notifications système activées. Vous recevrez vos rappels de séance.",
    );
    sendTestNotification();
  }
  return (
    <div className="preferences-layout">
      <Panel>
        <SectionHeading
          title="Votre terrain d’entraînement"
          subtitle="Sélectionnez uniquement le matériel disponible. Enregistrement immédiat."
        />
        <div className="equipment-grid">
          {Object.entries(EQUIPMENT)
            .filter(([k]) => k !== "bodyweight")
            .map(([k, n]) => (
              <button
                key={k}
                className={p.equipment.includes(k) ? "active" : ""}
                aria-pressed={p.equipment.includes(k)}
                onClick={() =>
                  updateProfile((q) => {
                    q.equipment = q.equipment.includes(k)
                      ? q.equipment.filter((v) => v !== k)
                      : [...q.equipment, k];
                  })
                }
              >
                <Icon
                  name={
                    k === "pool"
                      ? "Waves"
                      : k === "bike"
                        ? "Bike"
                        : k === "band"
                          ? "Spline"
                          : k === "rower"
                            ? "Sailboat"
                            : "Dumbbell"
                  }
                  size={25}
                />
                <span>{n}</span>
                <Icon
                  name={p.equipment.includes(k) ? "CircleCheck" : "Circle"}
                  size={16}
                />
              </button>
            ))}
        </div>
        <div className="info-line">
          <Icon name="Sparkles" size={18} />
          <p>
            Les alternatives et les nouveaux programmes utilisent ce matériel.
            Un exercice indisponible sera remplacé au lancement si une
            alternative compatible existe.
          </p>
        </div>
        <SectionHeading
          title="Groupes prioritaires"
          subtitle="Ces préférences orientent les décisions, sans supprimer l’équilibre global."
        />
        <div className="filter-chips">
          {Object.entries(MUSCLES)
            .filter(([k]) =>
              ["pec", "dos", "qua", "fes", "isc", "epL", "abs", "moy"].includes(
                k,
              ),
            )
            .map(([k, n]) => (
              <button
                className={p.preferences.priorities.includes(k) ? "active" : ""}
                key={k}
                onClick={() =>
                  updateProfile((q) => {
                    q.preferences.priorities =
                      q.preferences.priorities.includes(k)
                        ? q.preferences.priorities.filter((v) => v !== k)
                        : [...q.preferences.priorities, k];
                  })
                }
              >
                {n}
              </button>
            ))}
        </div>
      </Panel>
      <div>
        <Panel>
          <SectionHeading title="Votre expérience" />
          <Switch
            checked={p.preferences.clockVoice !== false}
            label="Voix du chrono"
            description="1 minute, 30, 15, puis 5, 4, 3, 2, 1 et le départ. Le reste du coaching est dit par YANIS."
            onChange={(v) => {
              updateProfile((q) => {
                q.preferences.clockVoice = v;
              });
              notify(v ? "Voix du chrono activée." : "Voix du chrono coupée.");
            }}
          />
          <label className="speech-rate-setting">
            <span>
              <strong>Vitesse d’élocution</strong>
              <small>
                Ajustez le débit des annonces du chrono.
              </small>
            </span>
            <span className="speech-rate-control">
              <input
                aria-label="Vitesse d’élocution"
                type="range"
                min="0.5"
                max="2"
                step="0.05"
                value={p.preferences.speechRate ?? 1}
                onChange={(e) => {
                  const rate = Number(e.target.value);
                  updateProfile((q) => {
                    q.preferences.speechRate = rate;
                  });
                }}
              />
              <output aria-live="polite">
                {Number(p.preferences.speechRate ?? 1).toFixed(2)}×
              </output>
            </span>
          </label>
          <Switch
            checked={p.preferences.notifications}
            label="Rappels et notifications"
            description={
              systemNotificationsSupported()
                ? systemNotificationPermission() === "denied"
                  ? "Refusées au niveau du système. Réautorisez-les dans les réglages, puis réactivez ici."
                  : "Séances (30 minutes avant), bilans et mesures, même application fermée. Un test est envoyé à l’activation."
                : "Indisponible ici : ce système n’expose pas les notifications à l’application."
            }
            onChange={notifications}
          />
          {p.preferences.notifications && (
            <div className="info-line">
              <Icon name="Bell" size={16} />
              <p>
                Notifications autorisées.{" "}
                <button
                  className="text-link"
                  onClick={() => {
                    const sent = sendTestNotification();
                    notify(
                      sent
                        ? "Notification de test envoyée : elle arrive dans quelques secondes."
                        : "L’envoi a échoué : vérifiez l’autorisation système.",
                      sent ? "success" : "error",
                    );
                  }}
                >
                  Envoyer un test
                </button>
                . Les rappels suivent votre calendrier et restent programmés
                quand l’application est fermée.
              </p>
            </div>
          )}
          <Field label="Apparence">
            <Select
              value={p.preferences.theme === "dark" ? "dark" : "light"}
              onChange={(e) => {
                const v = e.target.value;
                updateProfile((q) => {
                  q.preferences.theme = v;
                });
                notify(
                  v === "dark" ? "Thème sombre activé." : "Thème clair activé.",
                );
              }}
            >
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
            </Select>
          </Field>
          <p className="field-help">
            Se change aussi d’un geste depuis l’icône de la barre du haut.
            Chaque profil garde sa couleur : seuls les plans de fond varient.
          </p>
          <Switch
            checked={p.preferences.reducedMotion}
            label="Animations réduites"
            description="Coupe les animations décoratives, met les démonstrations en pause sur leur première image et supprime les défilements animés. Utile en cas de sensibilité au mouvement ou pour économiser la batterie."
            onChange={(v) => {
              updateProfile((q) => {
                q.preferences.reducedMotion = v;
              });
              document.documentElement.classList.toggle("reduce-motion", v);
              document.querySelectorAll(".movement-svg").forEach((el) => {
                if (v) el.pauseAnimations?.();
                else el.unpauseAnimations?.();
              });
              notify(
                v
                  ? "Animations réduites : démonstrations mises en pause."
                  : "Animations rétablies.",
              );
            }}
          />
        </Panel>
        <WearablePanel />
      </div>
    </div>
  );
}
function Goals() {
  const { p, updateProfile, notify } = useApp();
  const [title, setTitle] = useState(""),
    [month, setMonth] = useState(today().slice(0, 7));
  const done = p.goals.filter((g) => g.done).length;
  return (
    <>
      <div className="goal-banner">
        <Icon name="Target" size={42} />
        <div>
          <span className="eyebrow">LE CAP PRINCIPAL</span>
          <h2>{GOALS[p.user.goal]}</h2>
          <p>Des objectifs concrets. Une progression durable.</p>
        </div>
        <strong>
          {done}
          <span> / {p.goals.length}</span>
          <small>objectifs validés</small>
        </strong>
      </div>
      <Panel>
        <SectionHeading
          title="Définir votre prochain objectif"
          subtitle="Préférez un comportement mesurable : régularité, technique, récupération."
        />
        <form
          className="goal-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            updateProfile((q) => {
              q.goals.push({
                id: uid(),
                title: title.trim(),
                month,
                done: false,
              });
            });
            setTitle("");
            notify("Objectif ajouté.");
          }}
        >
          <Field label="Objectif">
            <Input
              required
              maxLength={180}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Terminer 12 séances ce mois-ci, à mon rythme"
            />
          </Field>
          <Field label="Mois">
            <Input
              type="month"
              value={month}
              required
              onChange={(e) => setMonth(e.target.value)}
            />
          </Field>
          <Button variant="primary" type="submit" icon="Plus">
            Ajouter
          </Button>
        </form>
      </Panel>
      <div className="goals-list">
        {p.goals.map((g) => (
          <Panel className={g.done ? "done" : ""} key={g.id}>
            <label>
              <input
                type="checkbox"
                checked={g.done}
                onChange={(e) => {
                  updateProfile((q) => {
                    q.goals.find((x) => x.id === g.id).done = e.target.checked;
                  });
                  if (e.target.checked)
                    notify(
                      "Objectif atteint. Un nouveau pas en avant.",
                      "record",
                    );
                }}
              />
              <span>
                <strong>{g.title}</strong>
                <small>{g.month}</small>
              </span>
            </label>
            <button
              className="icon-button"
              aria-label="Supprimer l’objectif"
              onClick={() =>
                updateProfile((q) => {
                  q.goals = q.goals.filter((x) => x.id !== g.id);
                })
              }
            >
              <Icon name="Trash2" size={17} />
            </button>
          </Panel>
        ))}
      </div>
      {!p.goals.length && (
        <Empty
          icon="Target"
          title="Quel sera votre prochain pas ?"
          text="Un petit objectif tenu vaut mieux qu’une grande promesse."
        />
      )}
    </>
  );
}
// ————— Fitness Brain : mémoire contrôlée (locale) —————
// Une proposition n'est utilisable qu'après confirmation manuelle ici même :
// le chat ne confirme jamais, et aucune mémoire ne touche au programme, aux
// séances ni aux performances.
function Data() {
  const {
    state,
    p,
    update,
    updateProfile,
    saving,
    notify,
    setModal,
    setStorageWarning,
    bundledBackup,
  } = useApp();
  const input = useRef(), backupCheckInput = useRef();
  const [backupCheck, setBackupCheck] = useState(null),
    [importing, setImporting] = useState(null),
    [target, setTarget] = useState(p.id),
    [diagnostic, setDiagnostic] = useState(null),
    [busy, setBusy] = useState(false);
  async function readFile(f) {
    if (!f) return;
    try {
      if (f.size > 40e6)
        throw new Error("Fichier trop volumineux (40 Mo maximum).");
      const d = parseImport(await f.text());
      if (d.format === "jarvis-profile") {
        restoreProfile(state, d);
        setImporting(d);
        setTarget(d.profileId);
      } else if (d.schemaVersion) {
        validateState(d);
        setImporting(d);
      } else {
        const owner = Object.values(state.profiles).find(
          (x) =>
            x.user.name?.toLocaleLowerCase("fr") ===
            String(d.profil?.nom || "").toLocaleLowerCase("fr"),
        );
        const destination = owner?.id || target;
        const backup = makeProfileBackup(d, destination);
        restoreProfile(state, backup);
        setTarget(destination);
        setImporting(backup);
      }
    } catch (e) {
      notify(e.message, "error");
    } finally {
      input.current.value = "";
    }
  }
  async function applyImport() {
    try {
      const profileOnly = importing.format === "jarvis-profile";
      const imported = profileOnly
        ? restoreProfile(state, importing).state
        : validateState(importing);
      await exportState(state);
      if (isStorageProtected()) {
        exportRecoveryData();
        unlockStorage();
        setStorageWarning("");
      }
      if (profileOnly) imported.activeProfile = importing.profileId;
      update(() => imported);
      setImporting(null);
      notify(
        "Import lancé. Vérifiez l’indicateur de sauvegarde et vos données.",
      );
    } catch (e) {
      notify(e.message, "error");
    }
  }
  return (
    <>
      <div className="storage-banner-card">
        <span className={`status-dot ${saving.ok ? "" : "error"}`} />
        <div>
          <strong>
            {saving.ok
              ? "Votre mémoire sportive est sauvegardée."
              : saveProblem(saving)?.title || "Enregistrement non confirmé."}
          </strong>
          <p>
            {saving.ok
              ? `Enregistrée sur cet appareil : ${saving.mode}.`
              : saveProblem(saving)?.message}
          </p>
        </div>
        <Icon name="Database" size={27} />
      </div>
      <AutoBackupStatus />
      {bundledBackup && (
        <Panel className="bundled-backup-card">
          <Icon name="DatabaseBackup" size={28} />
          <div>
            <h3>Sauvegarde de Yanis jointe à cette version</h3>
            <p>
              Programme démarré le 10 août 2026, journal, photos et bilans
              d’équipe. Restaurer uniquement Yanis sans toucher à Émilie.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() =>
              setModal({ type: "restore-profile", backup: bundledBackup })
            }
          >
            Voir la restauration
          </Button>
        </Panel>
      )}
      {isStorageProtected() && (
        <div className="warning-box">
          <Icon name="ShieldAlert" />
          <div>
            <strong>Originaux protégés · sauvegarde automatique bloquée</strong>
            <p>
              Téléchargez les copies avant de choisir une restauration. Vous
              pouvez importer un JSON valide ci-dessous.
            </p>
            <Button variant="secondary" onClick={exportRecoveryData}>
              Télécharger les copies originales
            </Button>
            <Button
              variant="secondary"
              onClick={() => setModal({ type: "unlock-storage" })}
            >
              Conserver cet état et réactiver la sauvegarde
            </Button>
          </div>
        </div>
      )}
      <Panel>
        <h2>Contrôler une sauvegarde JSON sans l’importer</h2>
        <p>Le fichier est lu uniquement sur cet appareil. Ce contrôle ne modifie ni ne remplace vos données.</p>
        <input ref={backupCheckInput} hidden type="file" accept=".json,application/json" onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          try {
            if (file.size > 40 * 1024 * 1024) throw new Error("Fichier trop volumineux (40 Mo maximum).");
            setBackupCheck(checkFullBackup(await file.text()));
          } catch (error) {
            setBackupCheck({ ok: false, message: `Contrôle impossible : ${error?.message || "erreur de lecture."} Aucun import ni remplacement n’a été effectué.` });
          } finally {
            event.target.value = "";
          }
        }} />
        <Button variant="secondary" onClick={() => backupCheckInput.current?.click()}>Choisir le JSON à contrôler</Button>
        {backupCheck && <p role="status">{backupCheck.message}</p>}
      </Panel>
      <div className="data-grid">
        <Panel>
          <span className="data-icon">
            <Icon name="Download" size={25} />
          </span>
          <h2>Gardez une copie de votre parcours.</h2>
          <p>
            Le JSON contient les deux profils, les séances, les photos, les
            programmes et l’historique. Ce fichier contient des données
            personnelles : conservez-le dans un endroit sûr. Les clés de service IA ne sont pas incluses dans ces exports ; il faudra les reconfigurer après une restauration complète. Les copies originales de récupération peuvent en contenir.
          </p>
          <Button
            variant="primary"
            icon="Download"
            onClick={() => exportState(state)}
          >
            Exporter la sauvegarde JSON
          </Button>
          <Button
            variant="secondary"
            icon="FileCode2"
            onClick={() => exportHTMLBackup(state)}
          >
            Sauvegarde HTML lisible
          </Button>
          <Button
            variant="secondary"
            icon={busy ? "LoaderCircle" : "Package"}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await exportPortable(state);
                notify("Application portable avec vos données exportée.");
              } catch (e) {
                notify(e.message, "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy
              ? "Assemblage du fichier…"
              : "Application HTML avec mes données"}
          </Button>
          <small>
            La version portable est compilée ; les sources du projet restent
            modulaires.
          </small>
        </Panel>
        <Panel>
          <span className="data-icon">
            <Icon name="Upload" size={25} />
          </span>
          <h2>Reprenez là où vous en étiez.</h2>
          <p>
            Importez une sauvegarde de l’appli, un export Transformation Yanis (Élite) /
            Émilie ou une sauvegarde HTML compatible. Aucun script importé n’est
            exécuté.
          </p>
          <Field label="Destination d’un ancien export">
            <Select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="elite">Profil Yanis uniquement</option>
              <option value="emilie">Profil Émilie uniquement</option>
            </Select>
          </Field>
          <input
            ref={input}
            hidden
            type="file"
            accept=".json,.html,application/json,text/html"
            onChange={(e) => readFile(e.target.files[0])}
          />
          <Button
            variant="secondary"
            icon="FolderOpen"
            onClick={() => input.current.click()}
          >
            Choisir une sauvegarde
          </Button>
          {importing && (
            <div className="import-preview">
              <Badge color="amber">CONFIRMATION REQUISE</Badge>
              <p>
                {importing.format === "jarvis-profile"
                  ? `La sauvegarde sera fusionnée dans le profil ${importing.profile.user.name}. L’autre profil restera intact. Les saisies locales sont prioritaires en cas de conflit.`
                  : importing.schemaVersion
                    ? "La sauvegarde remplacera les deux profils."
                    : `L’ancien export sera intégré au profil ${target === "elite" ? "Yanis" : "Émilie"}. L’autre profil restera intact.`}
              </p>
              <p>
                Enregistrez d’abord une sauvegarde séparée de l’état actuel et vérifiez qu’elle est bien accessible. Une fenêtre de téléchargement ou de partage s’ouvrira aussi avant l’import ; le partage ne garantit pas que vous avez enregistré le fichier.
              </p>
              <Button variant="primary" icon="Check" onClick={applyImport}>
                Sauvegarder puis importer
              </Button>
              <button className="text-link" onClick={() => setImporting(null)}>
                Annuler
              </button>
            </div>
          )}
          <small>
            Le stockage des anciennes applications dans un autre navigateur ne
            peut pas être récupéré par ce fichier seul. Exportez d’abord leur
            JSON.
          </small>
        </Panel>
      </div>
      <div className="two-columns">
        <Panel>
          <SectionHeading title="Vérifier l’environnement" />
          <p className="small-subtitle">
            Test non destructif : stockage, calcul 1RM et disponibilité des API
            navigateur.
          </p>
          <Button
            variant="secondary"
            icon="ShieldCheck"
            onClick={async () => {
              const d = await storageDiagnostic();
              setDiagnostic({
                ...d,
                "Calcul 1RM (80 × 10)": estimate1RM(80, 10) === 106.7,
              });
            }}
          >
            Lancer le diagnostic
          </Button>
          {diagnostic && (
            <div className="diagnostic-results">
              {Object.entries(diagnostic).map(([k, v]) => (
                <div key={k}>
                  <Icon name={v ? "CircleCheck" : "Info"} size={16} />
                  <span>{k}</span>
                  <Badge color={v ? "mint" : "amber"}>
                    {v ? "Disponible / OK" : "Indisponible"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Panel>
        <Panel>
          <SectionHeading title="Archives préservées" />
          {p.importWarnings?.map((w, i) => (
            <p className="small-subtitle amber-text" key={i}>
              {w}
            </p>
          ))}
          <p className="small-subtitle">
            Les champs de vos anciens exports non normalisés sont conservés dans
            une archive brute, sans altération.
          </p>
          <Button
            variant="secondary"
            icon="Archive"
            disabled={!p.legacyArchive}
            onClick={() =>
              download(
                `Archive-source-${p.id}.json`,
                JSON.stringify(p.legacyArchive, null, 2),
              )
            }
          >
            Exporter l’archive source
          </Button>
          {p.archivedPlans?.length > 0 && (
            <Button
              variant="secondary"
              icon="CalendarRange"
              onClick={() =>
                download(
                  `Programmes-anterieurs-${p.id}.json`,
                  JSON.stringify(p.archivedPlans, null, 2),
                )
              }
            >
              Exporter les anciens programmes
            </Button>
          )}
          <p className="small-subtitle">
            Les deux fichiers HTML originaux restent intacts dans le dossier
            uploads du projet de travail.
          </p>
        </Panel>
      </div>
      <Panel className="data-danger">
        <div>
          <h3>Réinitialiser ce profil</h3>
          <p>
            Efface l’historique de {p.id === "elite" ? "Yanis" : "Émilie"} sur
            cet appareil, pas l’autre profil. Exportez avant de continuer.
          </p>
        </div>
        <Button
          variant="danger"
          icon="RotateCcw"
          onClick={() => setModal({ type: "reset-profile" })}
        >
          Réinitialiser {p.id === "elite" ? "Yanis" : "Émilie"}
        </Button>
      </Panel>
    </>
  );
}
