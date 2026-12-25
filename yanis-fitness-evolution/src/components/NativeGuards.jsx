import { useEffect, useRef } from "react";
import { useApp } from "../store/AppContext.jsx";
import { isAndroid, SessionGuard } from "../platform/native.js";
import { autoBackup } from "../platform/auto-backup.js";
import { refreshReminderPermission, requestReminderPermission, syncReminders } from "../platform/reminders.js";
import { shouldStayAwake, timerCues, timerSignature } from "../engine/session-guard.js";
const ASKED = "yfe-rappels-demandes";
/** Tout ce que l'appli Android fait d'elle-même, sans bouton à toucher. */
export default function NativeGuards() {
  const { p, state, updateProfile, saving } = useApp();
  const timer = p?.timer,
    workout = p?.workout,
    voice = !!p?.preferences?.voice && p?.preferences?.sessionVoice !== false,
    rate = Number(p?.preferences?.speechRate) || 1;

  // Écran allumé pendant l'effort.
  const touch = useRef(Date.now()),
    awake = useRef(false),
    live = useRef({});
  live.current = { timer, workout };
  useEffect(() => {
    if (!isAndroid()) return;
    const apply = () => {
      const on = shouldStayAwake({ ...live.current, lastTouch: touch.current });
      if (on === awake.current) return;
      awake.current = on;
      SessionGuard.keepAwake({ on }).catch(() => {});
    };
    const touched = () => {
      touch.current = Date.now();
      apply();
    };
    apply();
    const i = setInterval(apply, 5000);
    document.addEventListener("pointerdown", touched, { passive: true });
    return () => {
      clearInterval(i);
      document.removeEventListener("pointerdown", touched);
    };
  }, [!!workout, timer?.id, timer?.paused, timer?.done]);

  // Chrono signalé même écran éteint.
  const signature = timerSignature(timer, voice, rate),
    lastCue = useRef(0);
  useEffect(() => {
    if (!isAndroid()) return;
    const cues = timerCues(timer);
    if (cues.length) {
      lastCue.current = cues[cues.length - 1].at;
      SessionGuard.startTimer({
        cues,
        title: timer.meta?.type === "rest" ? "Repos en cours" : timer.meta?.name || "Chrono en cours",
        current: timer.meta?.type === "rest" ? "Récupération" : timer.steps[timer.index]?.name || "",
        voice,
        rate,
      }).catch(() => {});
    } else if (lastCue.current > Date.now()) {
      // Pause ou arrêt volontaire. Une fin normale se termine d'elle-même,
      // pour ne pas couper le signal en cours.
      lastCue.current = 0;
      SessionGuard.stopTimer().catch(() => {});
    }
  }, [signature]);

  // Rappels : la permission est demandée une seule fois, puis le planning fait foi.
  useEffect(() => {
    if (!isAndroid() || !p) return;
    const t = setTimeout(async () => {
      let asked = true;
      try {
        asked = localStorage.getItem(ASKED) === "1";
        localStorage.setItem(ASKED, "1");
      } catch (e) {}
      if (asked) {
        await refreshReminderPermission();
        return;
      }
      if ((await requestReminderPermission()) === "granted")
        updateProfile((q) => {
          q.preferences.notifications = true;
        });
    }, 2500);
    return () => clearTimeout(t);
  }, [!!p]);
  useEffect(() => {
    if (!isAndroid() || !p) return;
    const t = setTimeout(() => syncReminders(p), 1500);
    return () => clearTimeout(t);
  }, [p?.id, p?.plan, p?.preferences, p?.forceTests]);

  // Sauvegarde automatique, seulement quand l'enregistrement normal va bien.
  useEffect(() => {
    if (!isAndroid() || !state || !saving?.ok || saving.pending) return;
    const t = setTimeout(() => autoBackup(state), 8000);
    return () => clearTimeout(t);
  }, [state, saving?.ok, saving?.pending]);
  return null;
}
