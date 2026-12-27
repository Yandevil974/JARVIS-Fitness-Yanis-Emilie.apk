import React from "react";
import { useApp, speak } from "../store/AppContext.jsx";
import { Icon } from "./ui.jsx";
// La voix du chrono. Le coaching parlé appartient à YANIS.
export default function VoiceCoach() {
  const { p, updateProfile } = useApp();
  if (!p?.workout) return null;
  const on = p.preferences.clockVoice !== false;
  return (
    <div className={`voice-coach ${on ? "on" : ""}`}>
      <button
        className="voice-coach-toggle"
        aria-pressed={on}
        onClick={() => {
          updateProfile((q) => {
            q.preferences.clockVoice = !on;
          });
          if (!on) speak("Le chrono parle.", true, undefined, { clock: true });
        }}
      >
        <Icon name={on ? "Volume2" : "VolumeX"} size={18} />
        <span>
          <strong>Voix du chrono {on ? "active" : "coupée"}</strong>
          <small>{on ? "1 minute, 30, 15, puis 5, 4, 3, 2, 1." : "Touche ici pour la remettre."}</small>
        </span>
      </button>
    </div>
  );
}
