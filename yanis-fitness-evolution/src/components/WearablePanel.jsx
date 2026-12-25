import React, { useEffect, useState } from "react";
import { useApp } from "../store/AppContext.jsx";
import { Panel, SectionHeading, Button, Badge, Icon } from "./ui.jsx";
import {
  bluetoothAvailability,
  heartRateZones,
  zoneForHeartRate,
} from "../engine/wearable.js";
import { connectHeart, disconnectHeart, freshBpm, useHeart } from "../engine/heart-live.js";
import { nativeBluetooth } from "../platform/heart-ble.js";
import { num } from "../engine/utils.js";
// Ceinture cardio : Bluetooth natif dans l'APK, Web Bluetooth dans Chrome. La
// connexion reste active quand on quitte cette page.
export default function WearablePanel() {
  const { p, updateProfile, notify } = useApp();
  const availability = nativeBluetooth() ? { ok: true } : bluetoothAvailability();
  const heart = useHeart();
  const [, refresh] = useState(0);
  useEffect(() => {
    const i = setInterval(() => refresh((n) => n + 1), 2000);
    return () => clearInterval(i);
  }, []);
  const connecting = heart.status === "connecting",
    device = heart.name ? heart : null,
    bpm = freshBpm(heart),
    live = bpm ? { bpm, rr: heart.rr } : null;
  const age = num(p.user.age),
    zones = age ? heartRateZones(age) : null,
    zone = live && age ? zoneForHeartRate(live.bpm, age) : null;
  async function pair() {
    try {
      const h = await connectHeart(() => notify("Capteur déconnecté.", "info"));
      if (!h) return;
      updateProfile((q) => {
        q.preferences.wearable = { name: h.name, id: h.id };
      });
      notify(`${h.name} connecté. Fréquence cardiaque en direct.`);
    } catch (e) {
      notify(e.message || "Connexion impossible.", "error");
    }
  }
  function disconnect() {
    disconnectHeart();
    notify("Capteur déconnecté.");
  }
  return (
    <Panel className="wearable-panel">
      <SectionHeading
        title="Ceinture cardio"
        subtitle="Connexion directe en Bluetooth, sans compte ni serveur."
      />
      {availability.ok ? (
        device ? (
          <div className="wearable-live">
            <div className="wearable-head">
              <div>
                <strong>{device.name}</strong>
                <small>
                  {connecting ? "Reconnexion…" : "Connecté"}
                  {device.battery != null ? ` · batterie ${device.battery} %` : ""}
                </small>
              </div>
              <Button variant="ghost" onClick={disconnect}>
                Déconnecter
              </Button>
            </div>
            <div className="wearable-bpm">
              <span className="bpm-value">{live ? live.bpm : "—"}</span>
              <span className="bpm-unit">bpm</span>
              {zone && (
                <Badge color={zone.color}>
                  Zone {zone.index} · {zone.name}
                </Badge>
              )}
            </div>
            {live?.rr?.length > 0 && (
              <p className="wearable-rr">
                Intervalles RR reçus : variabilité exploitable pour la récupération.
              </p>
            )}
            {!age && (
              <p className="wearable-rr">
                Renseignez votre âge dans l’onglet Profil pour afficher les zones
                cardiaques.
              </p>
            )}
            {zones && (
              <ul className="wearable-zones">
                {zones.map((z) => (
                  <li key={z.index} className={zone?.index === z.index ? "active" : ""}>
                    <span>
                      Z{z.index} · {z.name}
                    </span>
                    <small>
                      {z.min}–{z.max} bpm
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <>
            <p className="wearable-intro">
              Portez la ceinture, électrodes humides, puis touchez le bouton. Les
              ceintures Bluetooth Polar, Garmin, Wahoo ou Decathlon conviennent.
              Votre pouls s’affiche ensuite pendant les séances et les chronos.
            </p>
            <Button icon="Watch" onClick={pair} disabled={connecting}>
              {connecting ? "Recherche…" : "Connecter un capteur"}
            </Button>
          </>
        )
      ) : (
        <>
          <div className="info-line">
            <Icon name="Info" size={16} />
            <p>{availability.reason}</p>
          </div>
          <details className="wearable-samsung">
            <summary>
              <Icon name="Watch" size={14} /> Vous avez une montre Samsung Galaxy
              Watch ?
            </summary>
            <p>
              Les Galaxy Watch <strong>ne diffusent pas</strong> leur fréquence
              cardiaque en Bluetooth standard : Samsung garde le capteur pour
              Samsung Health. Aucune application ne peut contourner cela
              directement, et je préfère vous le dire plutôt que de vous laisser
              chercher.
            </p>
            <p>
              La solution qui fonctionne : installer sur la montre une application
              relais qui rediffuse le cardio comme une ceinture classique. « Heart
              for Bluetooth » (Play Store, sur la montre) est la plus utilisée et
              gratuite. Lancez-la sur la montre, laissez-la ouverte, puis
              appairez ici.
            </p>
            <p>
              Pensez à autoriser l’activité en arrière-plan pour la montre
              (Galaxy Wearable → Paramètres de la montre → Applications), sans
              quoi la diffusion se coupe au bout d’une minute.
            </p>
          </details>
        </>
      )}
      <p className="wearable-note">
        Aucune donnée de capteur n’est inventée : si rien n’est connecté, rien
        n’est affiché. Les mesures restent sur l’appareil.
      </p>
    </Panel>
  );
}
