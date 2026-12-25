import React from "react";
import { useApp } from "../store/AppContext.jsx";
import { Icon } from "./ui.jsx";
import { freshBpm, useHeart } from "../engine/heart-live.js";
import { zoneForHeartRate } from "../engine/wearable.js";
import { num } from "../engine/utils.js";
/** Cardio en direct pendant la séance. Rien ne s'affiche sans ceinture. */
export default function HeartChip() {
  const { p } = useApp(),
    heart = useHeart(),
    age = num(p.user.age);
  if (heart.status === "idle") return null;
  const bpm = freshBpm(heart),
    zone = bpm && age ? zoneForHeartRate(bpm, age) : null;
  return (
    <div className="heart-chip">
      <Icon name="HeartPulse" size={20} />
      <strong>{bpm || "—"}</strong>
      <span>{bpm ? `bpm${zone ? ` · ${zone.name}` : ""}` : "Ceinture : signal en attente"}</span>
    </div>
  );
}
