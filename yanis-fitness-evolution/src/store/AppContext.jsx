import { preserveUncertainSessionDuration } from "./session-duration.js";
import { bundledProfileBackup } from "../platform/native.js";
import { restoreProfile, personalDataPresent } from "./restoration.js";
import { nextWorkoutStep } from "../engine/workout-flow.js";
import {
  isAndroid,
  tactile,
  AndroidApp,
} from "../platform/native.js";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { loadState, saveState, saveOnExit } from "./storage.js";
import { prepareWorkout, nextSession } from "../engine/planner.js";
import { expireMemories } from "../brain/memory.js";
import { activeIndex, advance, answerFeel, clearFeel, feelNames, offerLoads, offerText, previewSet } from "../engine/set-flow.js";
import { createTimer, skipTimer, extendTimer, pauseTimer, advanceTimer } from "../engine/timer.js";
import { allSets, estimate1RM, warmup } from "../engine/fitness.js";
import { buildSummary } from "../engine/yanis-bridge.js";
import { programRequest } from "../engine/claude-program.js";
import { isRm, rmAdvice, rmSummary, saveRm } from "../engine/rm-session.js";
import { coachReport, needsYanis, exerciseIndex, liveWorkout, runCoach, sessionToStart, setCue, setSpoken } from "../engine/coach-voice.js";
import { callYanis, publishSummary, watchYanisCommands } from "../platform/yanis-bridge.js";
import { exerciseById } from "../data/library.js";
import { stretchImage } from "../data/library.js";
import { cooldownStretches } from "../engine/session-drills.js";
import { freezePrescription, isMissing, putBack, resumeSession } from "../engine/session-reopen.js";
import { applyEdits } from "../engine/coach-write.js";
import { voiceCardio } from "../engine/cardio-voice.js";
import { cardioTimer, recordCardio, saysCardio, waitingCardio } from "../engine/cardio-day.js";
import { completeSession } from "../engine/complete-session.js";
import { parseDay } from "../engine/coach-write.js";
import { today, uid, num, numberLabel } from "../engine/utils.js";
import { actualSet, numeric } from "../engine/validation.js";
import { ensureCoachPlan, nextSetAdvice, FEELS } from "../engine/coach-plan.js";
import { completePlanned } from "../engine/plan-memory.js";
const Context = createContext(null);
export const useApp = () => useContext(Context);
export function AppProvider({ children }) {
  const [state, setState] = useState(null),
    [page, setPage] = useState("dashboard"),
    [tab, setTab] = useState(null),
    [modal, setModal] = useState(null),
    [toast, setToast] = useState(null),
    [saving, setSaving] = useState({
      ok: true,
      mode: "initialisation",
      pending: true,
    }),
    [storageWarning, setStorageWarning] = useState(""),
    [bundledBackup, setBundledBackup] = useState(null),
    [restoreDismissed, setRestoreDismissed] = useState(false);
  const toastTimeout = useRef(),
    latest = useRef(),
    lastLog = useRef(0);
  latest.current = state;
  useEffect(() => {
    loadState().then(async ({ data, warning, blocked }) => {
      const backup =
        globalThis.__JARVIS_BUNDLED_BACKUP__ || (await bundledProfileBackup());
      if (backup) {
        setBundledBackup(backup);
        if (!blocked && !personalDataPresent(data.profiles[backup.profileId])) {
          try {
            const result = restoreProfile(data, backup);
            data = result.state;
            if (!result.alreadyApplied)
              data.profiles[backup.profileId].restoredAtStartup = true;
          } catch (e) {
            warning =
              warning ||
              "La sauvegarde jointe nécessite une restauration manuelle dans Profil.";
          }
        }
      }
      // Mémoires expirées : marquées au chargement, avant tout rendu, pour
      // qu'elles ne soient jamais rappelées ni reprises dans le contexte.
      for (const id of ["elite", "emilie"]) {
        const profile = data.profiles[id];
        if (profile) expireMemories(profile);
      }
      setState(data);
      setStorageWarning(warning);
    });
  }, []);
  useEffect(() => {
    if (!state) return;
    setSaving((s) => ({ ...s, pending: true }));
    const id = setTimeout(() => {
      saveState(state).then((result) => {
        if (latest.current === state) setSaving({ ...result, pending: false });
      });
    }, 150);
    return () => clearTimeout(id);
  }, [state]);
  useEffect(() => {
    const save = () => {
      if (latest.current) {
        saveOnExit(latest.current);
      }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);
  useEffect(() => {
    if (!isAndroid()) return;
    let listener,
      disposed = false;
    AndroidApp.addListener("backButton", async () => {
      if (modal) {
        setModal(null);
        return;
      }
      if (page !== "dashboard") {
        setPage("dashboard");
        setTab(null);
        return;
      }
      if (latest.current) {
        const result = await saveState(latest.current);
        if (!result.ok) {
          notify(
            result.error ||
              "Sauvegarde non confirmée. Exportez vos données avant de quitter.",
            "error",
          );
          return;
        }
      }
      AndroidApp.exitApp();
    }).then((h) => {
      if (disposed) h.remove();
      else listener = h;
    });
    return () => {
      disposed = true;
      listener?.remove();
    };
  }, [page, modal]);
  const p = state?.profiles[state.activeProfile];
  const lastNotice = useRef("");
  const notify = useCallback((message, type = "success") => {
    lastNotice.current = message;
    clearTimeout(toastTimeout.current);
    setToast({ message, type, id: uid() });
    toastTimeout.current = setTimeout(
      () => setToast(null),
      type === "record" ? 6000 : 4200,
    );
  }, []);
  const update = useCallback((fn) => {
    setSaving((s) => ({ ...s, pending: true }));
    setState((s) => {
      const copy = structuredClone(s);
      const next = fn(copy) || copy;
      next.updatedAt = Math.max(Date.now(), s.updatedAt + 1);
      return next;
    });
  }, []);
  const updateProfile = useCallback(
    (fn) =>
      update((s) => {
        const id = s.activeProfile;
        const result = fn(s.profiles[id]);
        if (result) s.profiles[id] = result;
      }),
    [update],
  );
  // Le coach est intégré d'office : son plan est créé une fois par profil.
  useEffect(() => {
    if (p && !p.coachPlan) updateProfile((q) => { ensureCoachPlan(q); });
  }, [p?.id, !!p?.coachPlan, updateProfile]);
  const undoAdvice = (exerciseIndex) =>
    updateProfile((q) => {
      const t = q.workout?.exercises[exerciseIndex];
      if (!t?.coachAdvice) return;
      t.targetLoad = t.coachAdvice.from;
      t.coachHold = true;
      delete t.coachAdvice;
    });
  const navigate = useCallback((next, sub = null) => {
    setPage(next);
    setTab(sub);
    setModal(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const switchProfile = (id) => {
    if (id === state.activeProfile) return;
    update((s) => {
      s.activeProfile = id;
    });
    setModal(null);
    setPage("dashboard");
    setTab(null);
    notify(
      `Profil ${id === "emilie" ? "Émilie" : "Yanis"} activé · données séparées`,
    );
  };
  const resumeInto = (q, id) => {
    for (const x of q.plan?.sessions || []) if (x.resumeId === id && x.status === "planned") x.status = "superseded";
    q.timer = null;
    resumeSession(q, q.sessions.find((x) => x.id === id), today());
  };
  const startWorkout = (planned) => {
    if (p.checkIns[today()]?.painReported) {
      notify(
        "Douleur importante signalée aujourd’hui : ne lancez pas un nouvel effort. Consultez si nécessaire.",
        "error",
      );
      setModal({ type: "checkin" });
      return;
    }
    if (
      p.timer &&
      p.timer.meta.type !== "rest" &&
      p.timer.meta.type !== "warmup"
    ) {
      notify(
        "Terminez, confirmez ou arrêtez le protocole en cours avant la musculation.",
        "info",
      );
      setModal({ type: "timer" });
      return;
    }
    if (p.workout) {
      setModal(null);
      navigate("training", "session");
      notify("Votre séance en cours a été reprise.");
      return;
    }
    // Suite d'une séance commencée un autre jour : on la reprend, on ne la recommence pas.
    if (planned?.resumeId && p.sessions.some((s) => s.id === planned.resumeId)) {
      updateProfile((q) => resumeInto(q, planned.resumeId));
      setModal(null);
      navigate("training", "session");
      return;
    }
    const workout = prepareWorkout(p, planned || nextSession(p));
    if (!workout.exercises.length) {
      notify(
        "Aucun exercice compatible. Vérifiez le matériel dans Profil.",
        "error",
      );
      return;
    }
    // Aucune charge ne change toute seule : la hausse ou la baisse est proposée, exercice par exercice.
    offerLoads(p, workout);
    freezePrescription(workout);
    updateProfile((q) => {
      q.workout = workout;
    });
    setModal(null);
    navigate("training", "session");
  };
  const setTimer = (steps, meta) => {
    if (p.checkIns[today()]?.painReported) {
      notify(
        "Douleur importante signalée : pas de nouvel effort. En cas de malaise, demandez une aide médicale.",
        "error",
      );
      return;
    }
    if (p.workout && !["rest", "warmup"].includes(meta?.type)) {
      notify(
        "Clôturez votre musculation avant de lancer un autre protocole. Les séries seront conservées.",
        "info",
      );
      setModal({ type: "finish-workout" });
      return;
    }
    if (p.timer && (p.timer.meta.type !== "rest" || !p.timer.done)) {
      notify(
        "Un minuteur est déjà en cours. Terminez-le ou arrêtez-le avant d’en lancer un autre.",
        "error",
      );
      setModal({ type: "timer" });
      return;
    }
    updateProfile((q) => {
      q.timer = createTimer(steps, meta);
    });
    setModal({ type: "timer" });
  };
  // Bilan 1RM : le nombre d'essais suit ce que la personne vient de réussir.
  const applyRm = (t, advice) => {
    if (!isRm(t)) return;
    if (advice.stop) t.targetSets = t.sets.length;
    else {
      if (advice.extra) { t.rm.sets.push({ kind: "try", reps: advice.reps, kg: advice.to }); t.targetSets = t.rm.sets.length; t.repTargets = t.rm.sets.map((s) => s.reps); }
      const next = t.rm.sets[t.sets.length];
      if (next) next.kg = advice.to;
    }
  };
  /** Il note déjà la suite : la question du ressenti est abandonnée, pas la série. */
  const clearFeelIfNext = (w, index) => {
    if (w.feelNext != null && index === w.feelNext && !(w.feelAsk || []).includes(index)) clearFeel(w);
  };
  const logSet = ({
    exerciseIndex,
    weight,
    reps,
    rpe,
    rir,
    unit,
    note = "",
    voice = false,
  }) => {
    if (Date.now() - lastLog.current < 400) return false;
    const w = p.workout;
    // À la voix, une série dite referme l'échauffement resté ouvert.
    const warm = voice && p.timer?.meta.type === "warmup";
    if (p.timer && p.timer.meta.type !== "rest" && !warm) {
      notify(
        "Validez ou arrêtez l’échauffement avant de saisir une série.",
        "info",
      );
      setModal({ type: "timer" });
      return false;
    }
    if (!w || w.safetyStop || p.checkIns[today()]?.painReported) {
      notify("La séance est suspendue ou indisponible.", "error");
      return false;
    }
    const target = w.exercises[exerciseIndex];
    if (!target) {
      notify("Exercice introuvable.", "error");
      return false;
    }
    if (target.unavailable) {
      notify(
        "Matériel indisponible : choisissez une alternative compatible ou terminez partiellement.",
        "error",
      );
      return false;
    }
    const ex = exerciseById(target.exerciseId);
    const count = target.sets.filter((s) => s.completed).length;
    if (count >= target.targetSets) {
      notify("Toutes les séries prévues sont déjà enregistrées.", "error");
      return false;
    }
    const r = num(reps),
      kg = num(weight),
      effort = num(rpe),
      remaining = num(rir);
    if (
      r == null ||
      r < 1 ||
      r > (ex.timed ? 3600 : 100) ||
      !Number.isInteger(r)
    ) {
      notify(
        "Renseignez un nombre entier de répétitions ou de secondes valide.",
        "error",
      );
      return false;
    }
    if (!ex.bodyweight && !ex.timed && (kg == null || kg < 0 || kg > 1000)) {
      notify("Renseignez la charge réellement utilisée.", "error");
      return false;
    }
    if (
      (effort != null && (effort < 1 || effort > 10)) ||
      (remaining != null && (remaining < 0 || remaining > 10))
    ) {
      notify("RPE : 1–10. RIR : 0–10.", "error");
      return false;
    }
    try {
      actualSet(
        {
          weight: ex.timed ? null : kg,
          reps: r,
          rpe: effort,
          rir: remaining,
          unit: unit || target.unit,
        },
        ex,
      );
    } catch (e) {
      notify(e.message, "error");
      return false;
    }
    lastLog.current = Date.now();
    tactile();
    const prior = allSets(p, { exerciseId: ex.id, unit: unit || target.unit });
    const best = Math.max(
      0,
      ...prior.map((s) => estimate1RM(s.weight, s.reps) || 0),
    );
    const est = ex.bodyweight || ex.timed ? null : estimate1RM(kg, r);
    const record = best > 0 && est != null && est > best;
    // Une charge proposée en cours d'exercice attendrait un oui : seul le bilan 1RM fait avancer les essais.
    const advice = isRm(target) ? rmAdvice(p, { ...target, unit: unit || target.unit }, { weight: kg, reps: r, rpe: effort, rir: remaining }, count + 1) : nextSetAdvice(
      p,
      { ...target, unit: unit || target.unit },
      { weight: ex.timed ? null : kg, reps: r, rpe: effort, rir: remaining },
      target.targetSets - count - 1,
    );
    if (warm) setModal(null);
    updateProfile((q) => {
      // Le repos d'avant ne doit plus être annoncé pendant l'enchaînement.
      if (warm) q.workout.warmupDone = true;
      if (q.timer && (warm || q.timer.meta.type === "rest")) q.timer = null;
      const t = q.workout.exercises[exerciseIndex];
      t.sets.push({
        id: uid(),
        weight: ex.timed ? null : kg,
        reps: r,
        rpe: effort,
        rir: remaining,
        unit: unit || target.unit,
        note,
        completed: true,
        createdAt: Date.now(),
      });
      t.unit = unit || t.unit;
      if (kg != null) t.targetLoad = kg;
      if (advice) {
        t.coachAdvice = { ...advice, setId: t.sets.at(-1).id };
        if (advice.to != null) t.targetLoad = advice.to;
        applyRm(t, advice);
      } else delete t.coachAdvice;
      saveRm(q, q.workout, t);
      clearFeelIfNext(q.workout, exerciseIndex);
      const flow = { ...advance(q.workout, exerciseIndex, effort != null || remaining != null) };
      if (advice?.rest && flow.rest > 0) flow.rest += advice.rest;
      if (record)
        q.notifications.unshift({
          id: uid(),
          date: today(),
          type: "record",
          text: `Nouveau 1RM estimé : ${ex.name}, ${est} kg.`,
          read: false,
        });
      if (flow.rest > 0)
        q.timer = createTimer(
          [
            {
              name: "Récupération prescrite",
              seconds: flow.rest,
              pattern: "breathe",
              kind: "rest",
            },
          ],
          { type: "rest", name: ex.name, workoutId: q.workout.id },
        );
    });
    notify(
      record
        ? `Nouveau record estimé · ${est} kg au 1RM`
        : `Série ${count + 1} enregistrée${est ? " · 1RM estimé " + est + " kg" : ""}`,
      record ? "record" : "success",
    );
    const after = structuredClone(w);
    after.exercises[exerciseIndex].sets.push({ completed: true });
    if (advice) applyRm(after.exercises[exerciseIndex], advice);
    clearFeelIfNext(after, exerciseIndex);
    advance(after, exerciseIndex, effort != null || remaining != null);
    const trial = structuredClone(after), rm = advice?.stop && isRm(target) ? saveRm({ forceTests: [] }, trial, { ...trial.exercises[exerciseIndex], sets: [...target.sets, { completed: true, weight: kg, reps: r }] }) : null;
    const step = nextWorkoutStep(after, exerciseIndex),
      following = after.exercises[step.index],
      left = following && following.sets.filter((s) => s.completed).length < following.targetSets;
    return {
      name: ex.name,
      count: count + 1,
      total: target.targetSets,
      reps: r,
      kg: ex.timed ? null : kg,
      timed: !!ex.timed,
      advice,
      rm,
      next: left ? exerciseById(following.exerciseId)?.name : null,
      ask: feelNames(after),
      offer: left && step.index !== exerciseIndex ? offerText(following) : "",
      rest: left && step.rest > 0 ? step.rest + (advice?.rest || 0) : 0,
    };
  };
  const finishWorkout = (rpe, note, discard = false) => {
    if (!p.workout) return;
    try {
      numeric(rpe, 1, 10, "RPE de séance");
    } catch (e) {
      notify(e.message, "error");
      return;
    }
    const completed = p.workout.exercises.reduce(
      (n, e) => n + e.sets.filter((s) => s.completed).length,
      0,
    );
    if (!completed && !discard) {
      notify(
        "Aucune série réalisée. Vous pouvez quitter sans enregistrer.",
        "error",
      );
      return;
    }
    const full =
      p.workout.exercises.every(
        (e) => e.sets.filter((s) => s.completed).length >= e.targetSets,
      ) && !p.workout.safetyStop;
    updateProfile((q) => {
      const w = q.workout;
      clearFeel(w);
      if (!discard) {
        w.status = full ? "completed" : "partial";
        w.finishedAt = Date.now();
        w.durationSec = Math.max(
          1,
          Math.round((Date.now() - w.startedAt) / 1000),
        );
        // Une séance laissée ouverte plusieurs jours ne doit pas bloquer
        // toutes les sauvegardes ni compter ce temps comme entraînement réel.
        preserveUncertainSessionDuration(w);
        w.rpe = num(rpe);
        w.note = note || "";
        delete w.resumeBack;
        q.sessions.push(w);
        if (w.planId) completePlanned(q, w.planId, w.status, w.date);
      } else if (!putBack(q, w)) q.forceTests = q.forceTests.filter((t) => t.sessionId !== w.id);
      if (q.timer?.meta.workoutId === w.id || q.timer?.meta.type === "rest")
        q.timer = null;
      q.workout = null;
    });
    setModal(null);
    navigate("training", "history");
    notify(
      discard
        ? "Séance quittée sans résultat ajouté."
        : full
          ? "Séance clôturée. Vérifiez l’indicateur de sauvegarde."
          : "Séance partielle clôturée. Vérifiez l’indicateur de sauvegarde.",
    );
  };
  useEffect(() => {
    const handler = (e) => notify(e.detail || "Export annulé.", "error");
    window.addEventListener("jarvis-export-error", handler);
    return () => window.removeEventListener("jarvis-export-error", handler);
  }, [notify]);
  /**
   * Fin d'un déroulé : l'échauffement laisse la place à la musculation ; les étirements terminent la séance.
   * Une séance avec des séries manquantes n'est jamais close d'office.
   */
  const endDrill = (t) => {
    const stretch = /tirements/i.test(t.meta.name || "");
    if (stretch && p.workout && !p.workout.safetyStop && !isMissing(p.workout)) {
      updateProfile((q) => { if (q.workout) q.workout.cooldownDone = true; if (q.timer?.id === t.id) q.timer = null; });
      finishWorkout(null, "");
      return;
    }
    updateProfile((q) => {
      if (q.workout && (!t.meta.workoutId || t.meta.workoutId === q.workout.id)) q.workout[stretch ? "cooldownDone" : "warmupDone"] = true;
      if (q.timer?.id === t.id) q.timer = null;
    });
    setModal((m) => (m?.type === "timer" ? null : m));
    if (p.workout) navigate("training", "session");
    notify(stretch ? "Étirements terminés. Bonne récupération." : "Échauffement terminé. À la musculation.");
  };
  const openExercise = (id) => setModal({ type: "exercise", exerciseId: id });
  /** Son ressenti, une fois par exercice, puis l'exercice suivant. */
  const giveFeel = (feel) => {
    updateProfile((q) => { answerFeel(q.workout, feel); });
  };
  /** Charge proposée pour l'exercice en cours : prise ou refusée, jamais appliquée d'office. */
  const answerOffer = (index, take) => {
    updateProfile((q) => {
      const t = q.workout.exercises[index];
      if (take && t.loadOffer) t.targetLoad = t.loadOffer.to;
      delete t.loadOffer;
    });
  };
  // ————— Pont avec YANIS —————
  const [openedAt, setOpenedAt] = useState(() => Date.now());
  // Résumé du jour (sans valeurs personnelles) publié pour YANIS ; commandes
  // reçues par lien yanisfit://cmd/… : ouvrir une page, lancer une séance, écrire dans l'appli.
  const bridgeHandlers = useRef({}),
    bridgeQueue = useRef([]);
  bridgeHandlers.current = { startWorkout, navigate, p };
  // La série que YANIS vient de relire et qui attend un oui : affichée en grand, pas encore notée.
  const [yanisAsk, setYanisAsk] = useState(null);
  useEffect(() => {
    if (!yanisAsk) return undefined;
    const t = setTimeout(() => setYanisAsk(null), 90000);
    return () => clearTimeout(t);
  }, [yanisAsk]);
  // Commande du coach reçue de YANIS : exécutée ici, puis le vrai résultat lui est rendu.
  const runYanisCoach = (cmd) => {
    const done = (r, silent = false) => {
      publishSummary({ id: cmd.id, ok: r.ok, text: r.text, at: Date.now() }, "result");
      // La proposition de Claude s'affiche déjà en grand : pas de message par-dessus.
      if (!silent && !cmd.dry && (!["claude", "program"].includes(cmd.op) || !r.ok)) notify(r.text, r.ok ? "success" : "info");
    };
    if (cmd.op !== "presence" || cmd.clear) setYanisAsk(null);
    try {
      const now = latest.current.profiles[latest.current.activeProfile];
      if (cmd.op === "presence") {
        // Fitness n'a plus de voix. Rien n'est publié : la réponse à une vraie commande ne doit pas être écrasée.
        return;
      }
      if (cmd.dry && cmd.op === "set") {
        const r = previewSet(now, cmd);
        if (r.ok) setYanisAsk({ text: r.short, id: cmd.id });
        if (now.workout) navigate("training", "session");
        return done(r);
      }
      if (cmd.op === "feel" || cmd.op === "load") {
        const w = now.workout;
        if (!w) return done({ ok: false, text: "Aucune séance n'est en cours." });
        if (cmd.op === "feel") {
          const names = feelNames(w);
          if (!names) return done({ ok: false, text: "Aucun ressenti n'est attendu pour l'instant." });
          giveFeel(cmd.feel);
          const after = structuredClone(now);
          answerFeel(after.workout, cmd.feel);
          const live = liveWorkout(after), word = { easy: "Facile, la prochaine fois je te proposerai un peu plus.", right: "Juste, on continue comme ça.", hard: "Dur, la prochaine fois je te proposerai de garder ou de baisser un peu." }[cmd.feel] || "D'accord, on passe.";
          return done({ ok: true, text: `${word} ${live.finished ? "Toutes les séries sont faites." : `Ensuite : ${setCue(live)}`}` });
        }
        const i = activeIndex(w), t = w.exercises[i], to = cmd.kg ?? t.loadOffer?.to;
        if (cmd.yes === false) { answerOffer(i, false); return done({ ok: true, text: `D'accord, on garde${t.targetLoad > 0 ? ` ${numberLabel(t.targetLoad)} kilos` : " la même charge"}.` }); }
        if (to == null || to < 0 || to > 1000) return done({ ok: false, text: "Il me faut la nouvelle charge." });
        const name = exerciseById(t.exerciseId).name;
        if (cmd.dry) return done({ ok: true, text: `${name} : passer à ${numberLabel(to)} kilos${t.unit === "kg/main" ? " par haltère" : ""}` });
        updateProfile((q) => { const e = q.workout.exercises[i]; e.targetLoad = to; if (e.rm?.sets[e.sets.length]) e.rm.sets[e.sets.length].kg = to; delete e.loadOffer; });
        return done({ ok: true, text: `C'est réglé, ${name} à ${numberLabel(to)} kilos.` });
      }
      if (cmd.op === "complete") {
        let date = "";
        try { if (cmd.date) date = parseDay(cmd.date, today()); } catch (e) { return done({ ok: false, text: e.message }); }
        const what = { ...cmd, date };
        const trial = completeSession(structuredClone(now), what, today());
        if (cmd.dry || !trial.ok) return done(trial);
        // Comme tout changement du coach : « annule » doit pouvoir le défaire.
        updateProfile((q) => { if (!q.coachPlan || !applyEdits(q, [{ do: "complete", ...what }], today()).ok) completeSession(q, what, today()); });
        return done({ ok: true, text: `C'est noté. ${trial.text}` });
      }
      if (cmd.op === "start") {
        if (now.workout) { navigate("training", "session"); return done({ ok: true, text: `La séance est déjà en cours. ${setCue(liveWorkout(now))}` }); }
        const r = sessionToStart(now, cmd);
        // Cardio ou piscine du jour : demandé par son nom, ou seul prévu.
        const extra = !cmd.date || parseDay(cmd.date, today()) === today() ? waitingCardio(now) : null;
        if (extra && (saysCardio(cmd.name) || r.error)) {
          const c = cardioTimer(now, extra, cmd.name || "");
          updateProfile((q) => { q.timer = createTimer(c.steps, c.meta); });
          setModal({ type: "timer" });
          return done({ ok: true, text: `C'est lancé : ${c.meta.name}, ${Math.round(c.steps.reduce((n, x) => n + x.seconds, 0) / 60)} minutes.` });
        }
        if (r.error) return done({ ok: false, text: r.error });
        if (r.resume) {
          if (now.checkIns[today()]?.painReported) return done({ ok: false, text: "Douleur signalée : pas de nouvel effort." });
          if (now.timer && !["rest", "warmup"].includes(now.timer.meta.type)) return done({ ok: false, text: "Un chrono est déjà en cours. Termine-le d'abord." });
          const trial = structuredClone(now); resumeInto(trial, r.resume.id);
          const w = trial.workout;
          updateProfile((q) => resumeInto(q, r.resume.id));
          setModal(null); navigate("training", "session");
          return done({ ok: true, text: `On reprend ${w.name} là où elle s'est arrêtée, les séries déjà faites sont gardées. ${setCue(liveWorkout({ ...now, workout: w }))}` });
        }
        lastNotice.current = "";
        startWorkout(r.session);
        const w = offerLoads(now, prepareWorkout(now, r.session)), blocked = now.checkIns[today()]?.painReported || (now.timer && !["rest", "warmup"].includes(now.timer.meta.type)) || !w.exercises.length;
        return done(blocked ? { ok: false, text: `La séance n'est pas lancée. ${lastNotice.current}`.trim() } : { ok: true, text: `C'est parti : ${r.session.name}. ${setCue(liveWorkout({ ...now, workout: w }))}` });
      }
      if (cmd.op === "go" && (cmd.to === "warmup" || cmd.to === "stretch")) {
        // Les étirements se demandent aussi après la séance : on reprend celle qui vient de finir.
        const warm = cmd.to === "warmup", session = now.workout || (warm ? null : now.sessions?.filter((x) => x.date === today()).at(-1));
        if (!session) return done({ ok: false, text: warm ? "Lance d'abord la séance." : "Pas de séance aujourd'hui à étirer." });
        if (now.checkIns[today()]?.painReported) return done({ ok: false, text: "Douleur signalée : pas de nouvel effort." });
        if (now.timer && now.timer.meta.type !== "rest" && !advanceTimer(now.timer).done) return done({ ok: false, text: "Un chrono est déjà en cours." });
        const steps = warm
          ? warmup(now, session).map((x) => ({ name: x.name, seconds: x.seconds, instruction: x.instruction, img: x.img, pattern: x.pattern, exerciseId: x.exerciseId || null }))
          : cooldownStretches(session).map((x) => ({ name: x.name, seconds: x.seconds || 30, instruction: x.instruction, img: stretchImage(x, now.id), pattern: "stretch" }));
        const meta = warm ? { type: "warmup", name: "Échauffement guidé", workoutId: session.id } : { type: "warmup", name: "Étirements guidés", workoutId: now.workout?.id || null };
        updateProfile((q) => { q.timer = createTimer(steps, meta); });
        setModal({ type: "timer" });
        return done({ ok: true, text: warm ? "L'échauffement commence." : "Les étirements commencent." });
      }
      // Le chrono ouvert (échauffement, étirements, cardio ou repos) obéit à la voix.
      const clock = now.timer && !now.timer.done ? now.timer : null, drill = clock && clock.meta.type !== "rest" ? clock : null;
      if (cmd.op === "go" && (["pause", "resume", "stop"].includes(cmd.to) || (drill && ["next", "skip_rest", "more_rest"].includes(cmd.to)))) {
        if (!now.timer) return done({ ok: false, text: "Aucun chrono n'est en cours." });
        const t = advanceTimer(now.timer), set = (next) => updateProfile((q) => { q.timer = next; });
        if (cmd.to === "stop") {
          const min = Math.round((t.elapsed || 0) / 60), warm = t.meta.type === "warmup" && !/tirements/i.test(t.meta.name || "");
          updateProfile((q) => { if (warm && q.workout) q.workout.warmupDone = true; q.timer = null; });
          setModal(null);
          return done({ ok: true, text: `${t.meta.type === "rest" ? "Repos" : t.meta.name || "Chrono"} arrêté.${["rest", "warmup", "recovery"].includes(t.meta.type) || !min ? "" : ` ${min} minute${min > 1 ? "s" : ""} faites, pas encore notées dans l'historique.`}` });
        }
        if (!clock || t.done) return done({ ok: false, text: "Ce chrono est déjà terminé." });
        if (cmd.to === "pause" || cmd.to === "resume") {
          if (t.paused === (cmd.to === "pause")) return done({ ok: true, text: t.paused ? "Le chrono est déjà en pause." : "Le chrono tourne déjà." });
          set(pauseTimer(t));
          return done({ ok: true, text: cmd.to === "pause" ? "Chrono en pause." : `Le chrono repart, il reste ${Math.round(t.remaining)} secondes.` });
        }
        if (cmd.to === "more_rest") { const sec = Math.max(5, Math.min(300, Math.trunc(cmd.seconds || 30))); set(extendTimer(t, sec)); return done({ ok: true, text: `${sec} secondes de plus.` }); }
        const next = skipTimer(t), warm = t.meta.type === "warmup";
        if (next.done && warm) endDrill(t);
        else set(next);
        return done({ ok: true, text: next.done ? `C'était le dernier, c'est terminé.${warm && !/tirements/i.test(t.meta.name || "") && now.workout ? ` ${setCue(liveWorkout(now))}` : ""}` : `On passe à : ${next.steps[next.index].name}.` });
      }
      if (cmd.op === "cardio") {
        if (drill) return done({ ok: false, text: "Un chrono est déjà en cours." });
        if (now.workout && now.workout.exercises.some((e) => e.sets.length)) return done({ ok: false, text: "Termine d'abord ta séance de musculation." });
        if (now.checkIns[today()]?.painReported) return done({ ok: false, text: "Douleur signalée : pas de nouvel effort." });
        const c = voiceCardio(now, cmd);
        if (c.error) return done({ ok: false, text: c.error });
        updateProfile((q) => { q.timer = createTimer(c.steps, c.meta); });
        setModal({ type: "timer" });
        return done({ ok: true, text: `C'est lancé : ${c.meta.name}, ${Math.round(c.steps.reduce((n, x) => n + x.seconds, 0) / 60)} minutes.` });
      }
      if (["finish", "go", "fix"].includes(cmd.op) || (cmd.op === "set" && cmd.failed)) {
        const w = now.workout;
        // Cardio ou piscine : le temps chronométré suffit, rien à saisir.
        if (!w && cmd.op === "finish" && now.timer && !["rest", "warmup"].includes(now.timer.meta.type)) {
          if (cmd.discard) { updateProfile((q) => { q.timer = null; }); setModal(null); return done({ ok: true, text: "Chrono fermé, rien n'est enregistré." }); }
          const r = recordCardio(structuredClone(now));
          if (!r || r.error) return done({ ok: false, text: r?.error || "C'est déjà enregistré." });
          updateProfile((q) => { recordCardio(q); });
          setModal(null);
          return done({ ok: true, text: `${r.name} enregistré : ${r.minutes} minutes${r.all ? "" : ", séance partielle"}.` });
        }
        if (!w) return done({ ok: false, text: "Aucune séance n'est en cours." });
        if (cmd.op === "finish") {
          const made = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.completed).length, 0), all = w.exercises.reduce((n, e) => n + e.targetSets, 0);
          if (!made && !cmd.discard) return done({ ok: false, text: "Aucune série n'est faite. Veux-tu quitter sans rien enregistrer ?" });
          if (cmd.rpe != null && (cmd.rpe < 1 || cmd.rpe > 10)) return done({ ok: false, text: "L'effort se note de 1 à 10." });
          const rms = rmSummary(now, w.id);
          finishWorkout(cmd.rpe, cmd.note, cmd.discard);
          return done({ ok: true, text: cmd.discard ? "Séance quittée, rien n'est enregistré." : `Séance enregistrée : ${made} séries sur ${all}.${rms.length ? ` Tes 1RM : ${rms.join(" ; ")}.` : ""}` });
        }
        if (cmd.op === "go") {
          if (cmd.to === "skip_rest" || cmd.to === "more_rest") {
            if (now.timer?.meta?.type !== "rest") return done({ ok: false, text: "Il n'y a pas de repos en cours." });
            const sec = Math.max(5, Math.min(300, Math.trunc(cmd.seconds || 30)));
            updateProfile((q) => { q.timer = cmd.to === "skip_rest" ? skipTimer(q.timer) : extendTimer(q.timer, sec); });
            return done({ ok: true, text: cmd.to === "skip_rest" ? `Repos terminé. ${setCue(liveWorkout({ ...now, timer: null }))}` : `${sec} secondes de repos en plus.` });
          }
          const cur = activeIndex(w), left = (e) => e.sets.filter((s) => s.completed).length < e.targetSets;
          let i = cmd.to === "exercise" ? exerciseIndex(w, cmd.name || "") : cmd.to === "previous" ? cur - 1 : w.exercises.findIndex((e, k) => k > cur && left(e));
          if (cmd.to === "next" && i < 0) i = w.exercises.findIndex((e, k) => k !== cur && left(e));
          if (i < 0 || i >= w.exercises.length) return done({ ok: false, text: cmd.to === "exercise" ? "Cet exercice n'est pas dans la séance." : "Il n'y a pas d'autre exercice." });
          updateProfile((q) => { clearFeel(q.workout); q.workout.currentIndex = i; });
          navigate("training", "session");
          return done({ ok: true, text: setCue(liveWorkout({ ...now, workout: { ...w, feelAsk: undefined, feelNext: undefined, currentIndex: i }, timer: null })) });
        }
        if (cmd.op === "fix") {
          const all = w.exercises.flatMap((e, k) => e.sets.map((s, n) => ({ k, n, s }))).sort((a, b) => (a.s.createdAt || 0) - (b.s.createdAt || 0)), last = all.at(-1);
          if (!last) return done({ ok: false, text: "Aucune série à corriger." });
          if ((cmd.kg != null && (cmd.kg < 0 || cmd.kg > 1000)) || (cmd.reps != null && (!Number.isInteger(cmd.reps) || cmd.reps < 1 || cmd.reps > 100))) return done({ ok: false, text: "Cette correction n'est pas possible." });
          const f = cmd.feel && FEELS[cmd.feel];
          if (cmd.kg == null && cmd.reps == null && !f) return done({ ok: false, text: "Que faut-il corriger : la charge, les répétitions ou le ressenti ?" });
          updateProfile((q) => {
            const e = q.workout.exercises[last.k], s = e.sets[last.n];
            if (cmd.kg != null) s.weight = cmd.kg;
            if (cmd.reps != null) s.reps = cmd.reps;
            if (f) { s.rpe = f.rpe; s.rir = f.rir; }
            saveRm(q, q.workout, e);
          });
          const kg = cmd.kg ?? last.s.weight;
          return done({ ok: true, text: `C'est corrigé, ${exerciseById(w.exercises[last.k].exerciseId).name} : ${cmd.reps ?? last.s.reps} fois${kg > 0 ? ` à ${numberLabel(kg)} kilos` : ""}.` });
        }
        const k = activeIndex(w), t = w.exercises[k];
        if (!isRm(t)) return done({ ok: false, text: "Pas notée. Dis-moi combien de répétitions tu as réussies, je note ça comme dur." });
        const made = structuredClone(w);
        made.exercises[k].targetSets = made.exercises[k].sets.length;
        const step = nextWorkoutStep(made, k);
        updateProfile((q) => {
          const e = q.workout.exercises[k];
          e.targetSets = e.sets.length;
          delete e.coachAdvice;
          q.workout.currentIndex = step.index;
          saveRm(q, q.workout, e);
          q.timer = createTimer([{ name: "Récupération prescrite", seconds: 180, pattern: "breathe", kind: "rest" }], { type: "rest", name: exerciseById(e.exerciseId).name, workoutId: q.workout.id });
        });
        const trial = structuredClone(now), rm = saveRm(trial, trial.workout, trial.workout.exercises[k]);
        made.currentIndex = step.index;
        return done({ ok: true, text: `D'accord, on s'arrête là pour ce mouvement.${rm ? ` ${rm.name} : 1RM à ${numberLabel(rm.estimate)} kilos, noté.` : " Pas de 1RM noté, aucun essai n'est passé."} ${setCue(liveWorkout({ ...now, workout: made, timer: null }))}` });
      }
      if (cmd.op === "set" || cmd.op === "keep") {
        const w = now.workout;
        if (!w) return done({ ok: false, text: "Aucune séance n'est en cours." });
        if (cmd.op === "keep") {
          const index = w.exercises.findIndex((e) => e.coachAdvice && e.coachAdvice.to !== e.coachAdvice.from);
          if (index < 0) return done({ ok: false, text: "Il n'y a pas de changement de charge à annuler." });
          const from = w.exercises[index].coachAdvice.from;
          undoAdvice(index);
          return done({ ok: true, text: `D'accord, on garde ${String(from).replace(".", ",")} kilos sur cet exercice.` });
        }
        // Le ressenti ne compte qu'à la dernière série, sauf pour les essais du bilan 1RM.
        const index = activeIndex(w), target = w.exercises[index], last = target.sets.filter((s) => s.completed).length + 1 >= target.targetSets, feel = (last || isRm(target)) && cmd.feel && FEELS[cmd.feel];
        if (cmd.reps == null) return done({ ok: false, text: "Il me faut le nombre de répétitions." });
        lastNotice.current = "";
        const r = logSet({ exerciseIndex: index, weight: cmd.kg ?? target?.targetLoad, reps: cmd.reps, rpe: feel?.rpe ?? null, rir: feel?.rir ?? null, voice: true });
        return done(r ? { ok: true, text: setSpoken(r) } : { ok: false, text: `Série pas notée. ${lastNotice.current}`.trim() });
      }
      const run = (q) => { ensureCoachPlan(q); return runCoach(q, cmd); };
      const result = run(structuredClone(now));
      if (result.ok && !cmd.dry) {
        updateProfile((q) => { run(q); });
        if (cmd.op === "claude") navigate("coach", "review");
        if (cmd.op === "program") navigate("coach", "program");
        if (cmd.op === "answer" && cmd.target === "program" && cmd.yes) navigate("program", "cycle");
        // Il voit tout de suite ce qui vient d'être écrit.
        if (cmd.op === "edit" && !now.workout) {
          const kinds = cmd.edits.map((e) => e.do);
          if (kinds.some((k) => ["meal", "food_swap", "ate"].includes(k))) navigate("nutrition", "today");
          else if (kinds.some((k) => ["delete", "restore", "move", "copy", "session", "rm_session", "add_ex", "remove_ex", "replace_ex", "set_ex", "planb"].includes(k))) navigate("program", "week");
          else if (cmd.edits.some((e) => e.do === "reopen")) navigate("training", cmd.edits.some((e) => e.resume) ? "session" : "history");
        }
      }
      done(result);
    } catch (e) {
      done({ ok: false, text: "Fitness n'a pas pu faire ce changement." });
    }
  };
  bridgeHandlers.current.runYanisCoach = runYanisCoach;
  const drainBridge = () => {
    if (!latest.current) return;
    while (bridgeQueue.current.length) {
      const cmd = bridgeQueue.current.shift(),
        h = bridgeHandlers.current;
      if (cmd.type === "open") {
        // « Mon programme » : si celui de Claude attend un oui, c'est lui qu'on montre, pas l'ancien.
        const draft = cmd.page === "program" && h.p?.coachPlan?.draft,
          // Accepté mais pas encore commencé : le cycle entier, car la semaine en cours est encore celle d'avant.
          soon = cmd.page === "program" && h.p?.plan?.source === "claude" && !h.p.plan.sessions.some((s) => s.source === "claude" && s.date <= today());
        h.navigate(draft ? "coach" : cmd.page, draft ? "program" : soon ? "cycle" : cmd.page === "coach" ? "review" : null);
      }
      else if (cmd.type === "coach") h.runYanisCoach(cmd);
      else if (cmd.type === "start") h.startWorkout();
    }
  };
  useEffect(() => {
    if (!isAndroid()) return undefined;
    let stop = () => {},
      disposed = false;
    watchYanisCommands((cmd) => {
      bridgeQueue.current.push(cmd);
      drainBridge();
    }).then((off) => {
      if (disposed) off();
      else stop = off;
    });
    return () => {
      disposed = true;
      stop();
    };
  }, []);
  useEffect(() => {
    if (state) drainBridge();
  }, [!!state]);
  useEffect(() => {
    if (!isAndroid() || !state) return undefined;
    const t = setTimeout(
      () => {
        const active = state.profiles[state.activeProfile];
        publishSummary(buildSummary(active));
        try { publishSummary(coachReport(active, undefined, undefined, openedAt), "coach"); } catch (e) {}
        try { if (active.coachPlan?.status === "active") publishSummary(programRequest(active), "program"); } catch (e) {}
      },
      900,
    );
    return () => clearTimeout(t);
  }, [state, openedAt]);
  // Fitness revient à l'écran : YANIS le sait, et propose la séance qui attend.
  useEffect(() => {
    const seen = () => { if (!document.hidden) setOpenedAt((x) => (Date.now() - x > 60000 ? Date.now() : x)); };
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, []);
  // YANIS est la seule voix : une séance qui attend ou un chrono qui tourne l'appelle s'il n'est pas déjà là.
  const need = needsYanis(p, openedAt);
  useEffect(() => {
    if (!need || !isAndroid()) return undefined;
    let i;
    const call = async () => {
      if (document.hidden) return;
      const now = latest.current.profiles[latest.current.activeProfile], why = needsYanis(now, openedAt);
      if (!why) return;
      if (why === "open") {
        // La même proposition, une fois toutes les 45 minutes au plus.
        const key = "yanis-appel", last = Number(localStorage.getItem(key) || 0);
        if (Date.now() - last < 2700000) return;
        const state = await callYanis();
        if (state === "called" || state === "present") localStorage.setItem(key, String(Date.now()));
        return;
      }
      const state = await callYanis();
      if (state === "absent") notify("YANIS n'est pas sur ce téléphone : personne ne dira les temps.", "info");
    };
    // Le compte rendu part d'abord, pour qu'il sache quoi dire en arrivant.
    const first = setTimeout(() => call().catch(() => {}), 1100);
    // S'il est coupé en route, il est rappelé.
    if (need === "live") i = setInterval(() => call().catch(() => {}), 10000);
    return () => { clearTimeout(first); clearInterval(i); };
  }, [need, openedAt, p?.timer?.id]);
  const value = {
    endDrill,
    state,
    bundledBackup,
    restoreDismissed,
    setRestoreDismissed,
    p,
    page,
    tab,
    modal,
    toast,
    saving,
    storageWarning,
    setStorageWarning,
    ready: !!state,
    update,
    updateProfile,
    notify,
    navigate,
    setTab,
    setModal,
    closeModal: () => setModal(null),
    switchProfile,
    startWorkout,
    setTimer,
    logSet,
    undoAdvice,
    finishWorkout,
    openExercise,
    giveFeel,
    answerOffer,
    yanisAsk,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
