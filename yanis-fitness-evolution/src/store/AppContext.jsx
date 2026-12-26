import { startupVoiceEnabled, startupVoiceMessage, startupVoiceLifecycle } from "../engine/startup-voice.js";
import { useConversationalModel } from "../engine/conversation-routing.js";
import { isStopWorkoutCommand } from "../engine/stop-workout-command.js";
import { preserveUncertainSessionDuration } from "./session-duration.js";
import { bundledProfileBackup } from "../platform/native.js";
import { restoreProfile, personalDataPresent } from "./restoration.js";
import { nextWorkoutStep } from "../engine/workout-flow.js";
import {
  isAndroid,
  NativeSpeech,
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
import { applyCoachAction } from "../engine/coach.js";
import { brainAnswer, applyBrainTurn } from "../brain/conversation.js";
import { brainConfig, brainReady, askArena } from "../engine/remote-brain.js";
import {
  confirmMemory,
  expireMemories,
  findMemory,
  forgetMemory,
  isExpired,
  rejectMemory,
  setMemoryValidity,
} from "../brain/memory.js";
import { setBrainEnabled as applyBrainEnabled } from "../brain/policy.js";
import { createTimer, skipTimer, extendTimer } from "../engine/timer.js";
import { allSets, estimate1RM } from "../engine/fitness.js";
import { buildSummary } from "../engine/yanis-bridge.js";
import { programRequest } from "../engine/claude-program.js";
import { isRm, rmAdvice, rmSummary, saveRm } from "../engine/rm-session.js";
import { coachReport, exerciseIndex, liveWorkout, runCoach, sessionToStart, setCue, setSpoken } from "../engine/coach-voice.js";
import { publishSummary, watchYanisCommands } from "../platform/yanis-bridge.js";
import { exerciseById } from "../data/library.js";
import { today, uid, num, numberLabel } from "../engine/utils.js";
import { actualSet, numeric } from "../engine/validation.js";
import { ensureCoachPlan, nextSetAdvice, FEELS } from "../engine/coach-plan.js";
import { completePlanned } from "../engine/plan-memory.js";
import { DEFAULT_SPEECH_RATE, normalizeSpeechRate } from "../engine/speech.js";
const Context = createContext(null);
export const useApp = () => useContext(Context);
let activeSpeechRate = DEFAULT_SPEECH_RATE;
export function setSpeechRate(rate) {
  activeSpeechRate = normalizeSpeechRate(rate);
}
export function stopSpeech() {
  if (isAndroid()) {
    try {
      const stopping = NativeSpeech.stop?.();
      stopping?.catch(() => {});
    } catch (e) {}
    return;
  }
  try {
    globalThis.speechSynthesis?.cancel();
  } catch (e) {}
}
// YANIS parle : Fitness se tait quelques secondes pour ne pas parler en même temps.
let yanisSpeaksUntil = 0;
export const hushForYanis = (ms = 9000) => { yanisSpeaksUntil = Date.now() + ms; };
export function speak(text, enabled = true, rate = activeSpeechRate) {
  if (!enabled || Date.now() < yanisSpeaksUntil) return;
  const speechRate = normalizeSpeechRate(rate);
  if (isAndroid()) {
    NativeSpeech.speak({ text, rate: speechRate }).catch(() => {});
    return;
  }
  if (!globalThis.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR";
    u.rate = speechRate;
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.lang.startsWith("fr"));
    if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  } catch (e) {}
}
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
  const startupVoice = useRef(null);
  if (!startupVoice.current) {
    startupVoice.current = startupVoiceLifecycle(() => {
      const current = latest.current;
      const profile = current?.profiles?.[current.activeProfile];
      if (startupVoiceEnabled(profile))
        speak(startupVoiceMessage(profile), true, profile.preferences.speechRate);
    }, typeof document === "undefined" || !document.hidden);
  }
  useEffect(() => {
    if (state) startupVoice.current.start();
  }, [state]);
  useEffect(() => {
    const lifecycle = startupVoice.current;
    if (isAndroid()) {
      let listener, disposed = false;
      AndroidApp.addListener("appStateChange", ({ isActive }) => lifecycle.setActive(isActive))
        .then((handle) => { if (disposed) handle.remove(); else listener = handle; })
        .catch(() => {});
      return () => { disposed = true; listener?.remove(); };
    }
    const change = () => lifecycle.setActive(!document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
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
  useEffect(() => {
    setSpeechRate(p?.preferences?.speechRate);
  }, [p?.preferences?.speechRate]);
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
    const workout = prepareWorkout(p, planned || nextSession(p));
    if (!workout.exercises.length) {
      notify(
        "Aucun exercice compatible. Vérifiez le matériel dans Profil.",
        "error",
      );
      return;
    }
    const increases = workout.exercises.filter((e) => e.autoIncrease);
    const detail = increases.map((e) => {
      const change = e.autoIncrease;
      return `${exerciseById(e.exerciseId).name} : ${numberLabel(change.from)} → ${numberLabel(change.to)} kg${change.unit === "kg/main" ? " par haltère" : ""}`;
    });
    const adaptation = increases.length ? {
      id: uid(),
      date: today(),
      at: Date.now(),
      label: "Hausses automatiques au démarrage",
      detail: `${detail.join(" ; ")}. Charges initiales ajustables ; séries et planning conservés.`,
    } : null;
    updateProfile((q) => {
      q.workout = workout;
      if (adaptation) q.adaptations.unshift(adaptation);
    });
    setModal(null);
    navigate("training", "session");
    if (increases.length) {
      const summary = `${detail.slice(0, 2).join(" ; ")}${detail.length > 2 ? ` ; et ${detail.length - 2} autre(s)` : ""}`;
      notify(`Hausse automatique appliquée : ${summary}. Charges ajustables.`, "info");
      speak(`Séance prête. Hausse automatique : ${summary}. Vous pouvez ajuster les charges.`, p.preferences.voice);
    } else {
      speak("Séance prête. Prenez le temps de vous échauffer.", p.preferences.voice);
    }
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
    speak(steps[0]?.name || "Minuteur lancé.", p.preferences.voice);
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
  const logSet = ({
    exerciseIndex,
    weight,
    reps,
    rpe,
    rir,
    unit,
    note = "",
  }) => {
    if (Date.now() - lastLog.current < 400) return false;
    const w = p.workout;
    if (p.timer && p.timer.meta.type !== "rest") {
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
    const advice = isRm(target) ? rmAdvice(p, { ...target, unit: unit || target.unit }, { weight: kg, reps: r, rpe: effort, rir: remaining }, count + 1) : nextSetAdvice(
      p,
      { ...target, unit: unit || target.unit },
      { weight: ex.timed ? null : kg, reps: r, rpe: effort, rir: remaining },
      target.targetSets - count - 1,
    );
    updateProfile((q) => {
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
      const flow = nextWorkoutStep(q.workout, exerciseIndex);
      if (advice?.rest && flow.rest > 0) flow.rest += advice.rest;
      q.workout.currentIndex = flow.index;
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
    speak(
      advice
        ? `Série enregistrée. ${advice.msg}`
        : "Série enregistrée. Prenez votre récupération.",
      p.preferences.voice,
    );
    const after = structuredClone(w);
    after.exercises[exerciseIndex].sets.push({ completed: true });
    if (advice) applyRm(after.exercises[exerciseIndex], advice);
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
        q.sessions.push(w);
        if (w.planId) completePlanned(q, w.planId, w.status, w.date);
      } else q.forceTests = q.forceTests.filter((t) => t.sessionId !== w.id);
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
    speak(
      discard
        ? "Séance quittée sans résultat ajouté."
        : "Séance clôturée. Vérifiez l’indicateur de sauvegarde.",
      p.preferences.voice,
    );
  };
  // Le Fitness Brain local est consulté d'abord : soit il répond (mémoire
  // contrôlée, rappel en lecture seule — jamais d'action sportive), soit il
  // délègue au coach déterministe historique, strictement inchangé.
  const sendCoach = (text) => {
    if (!String(text).trim()) return;
    text = String(text).slice(0, 1500);
    if (isStopWorkoutCommand(text)) {
      // Ne jamais supprimer une séance vide automatiquement. Le dialogue
      // existant laisse le choix à l'utilisateur. Une séance avec des séries
      // est clôturée par le même chemin que le bouton de la page entraînement.
      if (p.workout) {
        const completed = p.workout.exercises.some((e) => e.sets.some((set) => set.completed));
        if (completed) finishWorkout(null, "");
        else {
          setModal({ type: "finish-workout" });
          notify("Aucune série terminée : choisissez comment quitter, sans suppression automatique.", "info");
        }
      } else {
        const answer = p.timer
          ? "Aucune séance de musculation en cours. Un minuteur est actif : ouvrez-le pour le terminer ou l’arrêter sans perdre vos données."
          : "Aucune séance de musculation en cours à clôturer.";
        updateProfile((q) => {
          q.messages = [...q.messages,
            { id: uid(), role: "user", text, createdAt: Date.now() },
            { id: uid(), role: "assistant", text: answer, createdAt: Date.now() },
          ].slice(-100);
        });
        speak(answer, p.preferences.voice);
      }
      return;
    }
    const answer = brainAnswer(p, text);
    const turn = answer.turn || null;
    const arenaCfg = brainConfig(p);
    if (brainReady(arenaCfg) && useConversationalModel(text, answer)) {
      const aId = uid();
      const userMsg = { id: uid(), role: "user", text, createdAt: Date.now() };
      updateProfile((q) => {
        q.messages = [
          ...q.messages,
          userMsg,
          {
            id: aId,
            role: "assistant",
            text: "",
            brain:
              arenaCfg.provider +
              (arenaCfg.style === "collab" ? "//collab" : "//solo"),
            streaming: true,
            createdAt: Date.now(),
          },
        ].slice(-100);
      });
      let last = 0;
      let timer = null;
      const paint = (full, final) => {
        const write = () => {
          timer = null;
          updateProfile((q) => {
            const m = q.messages.find((x) => x.id === aId);
            if (m) {
              m.text = full;
              m.streaming = !final;
            }
          });
        };
        if (final) {
          if (timer) clearTimeout(timer);
          write();
          return;
        }
        const now = Date.now();
        if (now - last > 120) {
          last = now;
          write();
        } else if (!timer) {
          timer = setTimeout(write, 140);
        }
      };
      askArena(arenaCfg, p.messages, text, {
        onDelta: (full) => paint(full, false),
      })
        .then((finalText) => {
          paint(finalText, true);
          speak(finalText, p.preferences.voice);
        })
        .catch((e) => {
          paint(answer.text, true);
          updateProfile((q) => {
            const m = q.messages.find((x) => x.id === aId);
            if (m) {
              m.brain = null;
              m.fallback = true;
            }
          });
          notify(
            "Plate-forme IA injoignable (" +
              (e && e.message ? e.message : "erreur") +
              "). Cerveau local en secours.",
            "info",
          );
          speak(answer.text, p.preferences.voice);
        });
      return;
    }
    let newProfile = p;
    if (answer.automatic && answer.action)
      newProfile = applyCoachAction(p, answer.action).profile;
    const a = {
      id: uid(),
      role: "assistant",
      text: answer.text,
      action: answer.action,
      choices: answer.choices,
      exerciseIds: answer.exerciseIds,
      navigate: answer.navigate,
      tab: answer.tab,
      brain: answer.brain,
      applied: !!answer.automatic,
      createdAt: Date.now(),
    };
    updateProfile((q) => {
      const profile = newProfile === p ? q : newProfile;
      // Crée l'éventuelle proposition mémoire sur le clone du profil : la
      // mémoire reste distante de toute action sportive.
      if (turn) applyBrainTurn(profile, turn);
      return {
        ...profile,
        messages: [
          ...q.messages,
          {
            id: uid(),
            role: "user",
            text: String(text).slice(0, 1500),
            createdAt: Date.now(),
          },
          a,
        ].slice(-100),
      };
    });
    speak(answer.text, p.preferences.voice);
  };
  // ————— Mémoire contrôlée : confirmation strictement manuelle —————
  // Ces actions ne peuvent être appelées que depuis l'interface (le chat ne
  // confirme jamais) : ce sont elles qui portent `via: "interface"`.
  const brainConfirm = (id) => {
    try {
      const memory = findMemory(p, id);
      if (!memory) throw new Error("Proposition mémoire introuvable.");
      if (memory.state === "rejected")
        throw new Error("Cette proposition a été refusée.");
      if (memory.state === "confirmed") return;
      if (isExpired(memory))
        throw new Error(
          "Cette proposition a expiré : elle n’est plus confirmable.",
        );
      updateProfile((q) => {
        confirmMemory(q, id, { via: "interface" });
      });
      notify(
        "Mémoire confirmée. Elle pourra être rappelée ; aucune action sportive n’a été déclenchée.",
      );
    } catch (e) {
      notify(e.message, "error");
    }
  };
  const brainReject = (id) => {
    try {
      const memory = findMemory(p, id);
      if (!memory) throw new Error("Proposition mémoire introuvable.");
      if (memory.state === "confirmed")
        throw new Error("Une mémoire confirmée se supprime avec « Oublier ».");
      updateProfile((q) => {
        rejectMemory(q, id, { via: "interface" });
      });
      notify("Proposition refusée : elle ne sera ni rappelée ni reprise.");
    } catch (e) {
      notify(e.message, "error");
    }
  };
  const brainForget = (id) => {
    try {
      if (!findMemory(p, id)) throw new Error("Mémoire introuvable.");
      updateProfile((q) => {
        forgetMemory(q, id);
      });
      notify("Mémoire supprimée.");
    } catch (e) {
      notify(e.message, "error");
    }
  };
  const brainValidity = (id, days) => {
    try {
      if (!findMemory(p, id)) throw new Error("Mémoire introuvable.");
      updateProfile((q) => {
        setMemoryValidity(q, id, days);
      });
      notify(
        days
          ? `Validité mise à jour : ${days} jours.`
          : "Validité mise à jour : permanente.",
      );
    } catch (e) {
      notify(e.message, "error");
    }
  };
  const brainToggle = (enabled) => {
    updateProfile((q) => {
      applyBrainEnabled(q, enabled);
    });
    notify(
      enabled
        ? "Fitness Brain activé : mémoire contrôlée locale, aucune donnée envoyée."
        : "Fitness Brain désactivé : le coach déterministe reste pleinement utilisable.",
    );
  };
  const applyMessage = (message, extra = {}) => {
    try {
      const saved = p.messages.find((m) => m.id === message.id);
      if (!saved || saved.applied)
        throw new Error(
          "Cette demande est déjà appliquée ou n’est plus disponible.",
        );
      if (message.action?.type === "log") {
        setModal({ type: "log", data: message.action, messageId: message.id });
        return;
      }
      const { profile, detail } = applyCoachAction(p, message.action, extra);
      profile.messages = profile.messages.map((m) =>
        m.id === message.id ? { ...m, applied: true, result: detail } : m,
      );
      updateProfile(() => profile);
      notify(detail);
      speak(detail, p.preferences.voice);
    } catch (e) {
      notify(e.message, "error");
    }
  };
  useEffect(() => {
    const handler = (e) => notify(e.detail || "Export annulé.", "error");
    window.addEventListener("jarvis-export-error", handler);
    return () => window.removeEventListener("jarvis-export-error", handler);
  }, [notify]);
  const openExercise = (id) => setModal({ type: "exercise", exerciseId: id });
  // ————— Pont avec YANIS —————
  // Résumé du jour (sans valeurs personnelles) publié pour YANIS ; commandes
  // reçues par lien yanisfit://cmd/… : ouvrir une page, lancer la séance du
  // jour ou transmettre une phrase au coach, comme si elle était saisie ici.
  const bridgeHandlers = useRef({}),
    bridgeQueue = useRef([]);
  bridgeHandlers.current = { startWorkout, sendCoach, navigate, p };
  // Commande du coach reçue de YANIS : exécutée ici, puis le vrai résultat lui est rendu.
  const runYanisCoach = (cmd) => {
    const done = (r, silent = false) => {
      publishSummary({ id: cmd.id, ok: r.ok, text: r.text, at: Date.now() }, "result");
      // La proposition de Claude s'affiche déjà en grand : pas de message par-dessus.
      if (!silent && !(cmd.op === "edit" && cmd.dry) && (!["claude", "program"].includes(cmd.op) || !r.ok)) notify(r.text, r.ok ? "success" : "info");
    };
    hushForYanis();
    try {
      const now = latest.current.profiles[latest.current.activeProfile];
      if (cmd.op === "presence") {
        // YANIS accompagne la séance : Fitness se tait et lui laisse la voix.
        // Rien n'est publié : la réponse à une vraie commande ne doit pas être écrasée.
        hushForYanis(cmd.on ? 50000 : 0);
        return;
      }
      if (cmd.op === "start") {
        if (now.workout) { navigate("training", "session"); return done({ ok: true, text: `La séance est déjà en cours. ${setCue(liveWorkout(now))}` }); }
        const r = sessionToStart(now, cmd);
        if (r.error) return done({ ok: false, text: r.error });
        lastNotice.current = "";
        startWorkout(r.session);
        const w = prepareWorkout(now, r.session), blocked = now.checkIns[today()]?.painReported || (now.timer && !["rest", "warmup"].includes(now.timer.meta.type)) || !w.exercises.length;
        return done(blocked ? { ok: false, text: `La séance n'est pas lancée. ${lastNotice.current}`.trim() } : { ok: true, text: `C'est parti : ${r.session.name}. ${setCue(liveWorkout({ ...now, workout: w }))}` });
      }
      if (["finish", "go", "fix"].includes(cmd.op) || (cmd.op === "set" && cmd.failed)) {
        const w = now.workout;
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
          const cur = w.currentIndex || 0, left = (e) => e.sets.filter((s) => s.completed).length < e.targetSets;
          let i = cmd.to === "exercise" ? exerciseIndex(w, cmd.name || "") : cmd.to === "previous" ? cur - 1 : w.exercises.findIndex((e, k) => k > cur && left(e));
          if (cmd.to === "next" && i < 0) i = w.exercises.findIndex((e, k) => k !== cur && left(e));
          if (i < 0 || i >= w.exercises.length) return done({ ok: false, text: cmd.to === "exercise" ? "Cet exercice n'est pas dans la séance." : "Il n'y a pas d'autre exercice." });
          updateProfile((q) => { q.workout.currentIndex = i; });
          navigate("training", "session");
          return done({ ok: true, text: setCue(liveWorkout({ ...now, workout: { ...w, currentIndex: i }, timer: null })) });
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
        const k = w.currentIndex || 0, t = w.exercises[k];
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
        const index = w.currentIndex || 0, target = w.exercises[index], feel = cmd.feel && FEELS[cmd.feel];
        if (cmd.reps == null) return done({ ok: false, text: "Il me faut le nombre de répétitions." });
        lastNotice.current = "";
        const r = logSet({ exerciseIndex: index, weight: cmd.kg ?? target?.targetLoad, reps: cmd.reps, rpe: feel?.rpe ?? null, rir: feel?.rir ?? null });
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
      else if (cmd.type === "say") {
        h.navigate(h.p?.workout ? "training" : "jarvis", h.p?.workout ? "session" : null);
        h.sendCoach(cmd.text);
      }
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
        try { publishSummary(coachReport(active), "coach"); } catch (e) {}
        try { if (active.coachPlan?.status === "active") publishSummary(programRequest(active), "program"); } catch (e) {}
      },
      900,
    );
    return () => clearTimeout(t);
  }, [state]);
  const value = {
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
    sendCoach,
    applyMessage,
    openExercise,
    brainConfirm,
    brainReject,
    brainForget,
    brainValidity,
    brainToggle,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
