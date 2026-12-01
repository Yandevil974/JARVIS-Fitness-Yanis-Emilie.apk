import React, { useState, useRef, useEffect, useCallback } from "react";
import { assetSrc, norm } from "../engine/utils.js";
import { demonstrationFor, DEMO_LABELS } from "../engine/demo-match.js";
import { coachingFor, videoFor, VIDEO_LABEL } from "../data/exercise-videos.js";
import { exerciseGif } from "../data/media.js";
import { motionFor } from "../engine/human-motion.js";
import { POOL_GUIDES } from "../data/library.js";
import { useApp } from "../store/AppContext.jsx";
import { Icon } from "./ui.jsx";
import Anatomy from "./Anatomy.jsx";
import HumanAnim from "./HumanAnim.jsx";
// Démonstration d'un exercice ou d'une étape de séance.
// Ordre de résolution (aucun écran vide, aucun placeholder générique) :
// 0. vidéo 3D validée ou vidéo IA avec consigne corrective ("coached") ;
// 1. GIF source exact de l'exercice ; 2. association explicite / famille
// (moteur demo-match) ; 3. visuel de guide piscine pour une étape nommée ;
// 4. animation humaine créée (moteur human-motion, geste propre au pattern)
//    — cartes d'exercice uniquement : le VRAI comportement 1.5.0 ne montre
//    JAMAIS de figure « créée » pour les étapes nommées (protocoles piscine,
//    cardio elliptique, HIIT) ; elles reçoivent le visuel humain de
//    récupération (ou la cadence respiratoire), comme dans l'original ;
// 5. respiration guidée ; 6. vue anatomique (exercices non filmables).
function poolGuideFor(name) {
  const n = norm(name);
  return (
    POOL_GUIDES.find((g) => g.img && g.k.some((k) => n.includes(norm(k)))) ||
    null
  );
}
export function demonstration(exercise, movementName) {
  if (exercise) {
    const d = demonstrationFor(exercise);
    if (d) return { ...d, exact: d.level === "exact" };
  }
  if (movementName) {
    const guide = poolGuideFor(movementName);
    if (guide)
      return {
        path: guide.img,
        name: guide.t,
        exact: false,
        level: "variante",
      };
  }
  return null;
}
function formatLiveCountdown(value) {
  const seconds = Math.max(0, Math.ceil(Number(value) || 0));
  return seconds >= 60
    ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
    : `${seconds} s`;
}
export default function Movement({
  exercise,
  pattern,
  movementName,
  small = false,
  controls = true,
  live = null,
  belowVisual = null,
}) {
  const candidate = demonstration(exercise, movementName),
    image = useRef();
  // Vidéo prioritaire si elle est validée ou accompagnée de sa consigne.
  // La vidéo est la seule source : plus de second média qui doublonne la
  // démonstration (le GIF ne revient que pour les fiches sans clip, par le
  // repli `media` ci-dessous).
  const video = exercise ? videoFor(exercise) : null,
    coaching = exercise ? coachingFor(exercise) : null,
    // GIF conservé uniquement si la fiche n'a aucun clip, et seulement pour les
    // étapes sans fiche d'exercice (échauffement, récupération, protocole).
    gif = exercise ? exerciseGif(exercise) : null,
    media = video || (exercise && !gif) ? null : candidate;
  const videoRef = useRef(null);
  const { p, setModal } = useApp();
  const reduced =
    !!p?.preferences?.reducedMotion ||
    (typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = useState(reduced);
  const [frozen, setFrozen] = useState(null);
  const breathe = ["breathe", "respiration"].includes(
    pattern || exercise?.pattern,
  );
  // Figure « créée » uniquement pour une carte d'exercice sans visuel humain :
  // les étapes nommées d'un protocole (piscine, elliptique, HIIT) suivent le
  // comportement 1.5.0 — visuel humain du guide ou de récupération, jamais de
  // personnage bâton.
  const motion =
    !video && !media && exercise && !breathe ? motionFor(exercise) : null;
  const capture = useCallback(() => {
    if (!image.current?.naturalWidth) return;
    try {
      const c = document.createElement("canvas");
      c.width = image.current.naturalWidth;
      c.height = image.current.naturalHeight;
      c.getContext("2d").drawImage(image.current, 0, 0);
      setFrozen(c.toDataURL());
    } catch (e) {}
  }, []);
  useEffect(() => {
    setFrozen(null);
    setPaused(reduced);
  }, [exercise?.id, media?.path, video?.src, reduced]);
  // Quand une vidéo 3D est disponible, Lecture/Pause pilote la vidéo ;
  // sinon comportement historique (figer le GIF / animer la figure).
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (paused) el.pause();
    else el.play().catch(() => {});
    // Arrêter le média lors d'un changement d'exercice ou du démontage.
    return () => el.pause();
  }, [paused, video?.src]);
  const toggle = () => {
    if (!video && !paused) capture();
    setPaused((v) => !v);
  };
  const zoomable = (video || media || motion) && !small;
  return (
    <div
      className={`movement human-movement ${small ? "small" : ""} ${video || media || motion ? "has-media" : ""} ${breathe ? "breathing-human" : ""}`}
    >
      {(live || zoomable) && (
        <div className="movement-toolbar">
          {live && (
            <div className="movement-live" aria-label="Informations de la séance">
              <div className="movement-live-metrics">
                <span className="movement-live-metric">
                  <small>SÉRIE</small>
                  <strong>
                    {live.completed >= live.totalSets
                      ? "Terminé"
                      : `${Math.min(live.completed + 1, live.totalSets)} / ${live.totalSets}`}
                  </strong>
                </span>
                <span className="movement-live-metric">
                  <small>OBJECTIF</small>
                  <strong>{live.target}</strong>
                </span>
              </div>
              {live.rest != null && (
                <div className="movement-live-rest">
                  <Icon name="Timer" size={14} />
                  <span>Récupération</span>
                  <strong>{formatLiveCountdown(live.rest)}</strong>
                </div>
              )}
              <div className="movement-live-progress">
                <div className="movement-live-progress-label">
                  <span>Progression de la séance</span>
                  <strong>{Math.round(live.progress)} %</strong>
                </div>
                <div className="movement-live-progress-track">
                  <span
                    style={{
                      width: `${Math.max(0, Math.min(100, live.progress))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
          {zoomable && (
            <button
              type="button"
              className="movement-zoom"
              title="Agrandir"
              onClick={() =>
                setModal({
                  type: "image",
                  src: video?.src || media?.path,
                  poster: video?.poster || null,
                  title: video?.label || media?.name || exercise?.name,
                  notice: video?.status === "coached" ? coaching?.notice : null,
                  noticeTitle:
                    video?.status === "coached" ? coaching?.title : null,
                  spoken: video?.status === "coached" ? coaching?.spoken : null,
                  motion: video || media ? null : motion || null,
                })
              }
            >
              <Icon name="Maximize2" size={13} /> Agrandir
            </button>
          )}
        </div>
      )}
      <div className="movement-visual">
        {video ? (
          <video
            ref={videoRef}
            className="movement-video"
            src={assetSrc(video.src)}
            poster={video.poster ? assetSrc(video.poster) : undefined}
            title={video.label || exercise?.name}
            aria-label={video.label || exercise?.name}
            loop
            muted
            playsInline
            preload="metadata"
            autoPlay={!reduced && !paused}
          />
        ) : media ? (
          <img
            ref={image}
            className={`movement-media ${paused ? "paused" : ""}`}
            src={paused && frozen ? frozen : assetSrc(media.path)}
            alt={
              media.exact
                ? `Démonstration humaine : ${media.name}`
                : `Démonstration humaine d’un mouvement proche : ${media.name}`
            }
            loading="lazy"
            onLoad={() => {
              if (paused && !frozen) capture();
            }}
          />
        ) : motion ? (
          <HumanAnim
            spec={motion}
            paused={paused}
            reduced={reduced}
            small={small}
          />
        ) : breathe ? (
          <div className="human-recovery-visual">
            <img
              src={assetSrc("/recovery-human.jpg")}
              alt="Sportive en posture de récupération et respiration calme"
              loading="lazy"
            />
            <div className={`breath-cadence ${paused ? "paused" : ""}`}>
              <span />
              <p>Inspirez doucement · Expirez lentement</p>
            </div>
          </div>
        ) : exercise ? (
          <div className="movement-atlas">
            <Anatomy
              primary={[exercise.muscle]}
              secondary={exercise.secondary || []}
              compact
            />
          </div>
        ) : (
          <div className="human-recovery-visual">
            <img
              src={assetSrc("/recovery-human.jpg")}
              alt="Sportive en posture de récupération et respiration calme"
              loading="lazy"
            />
          </div>
        )}
      </div>
      {belowVisual}
      {controls && (
        <div className="movement-controls">
          {video || media || motion || breathe ? (
            <button
              onClick={toggle}
              aria-label={
                paused ? "Lire l’animation" : "Mettre l’animation en pause"
              }
            >
              <Icon name={paused ? "Play" : "Pause"} size={14} />
              {paused ? "Lecture" : "Pause"}
            </button>
          ) : (
            <Icon name="ScanLine" size={15} />
          )}
          <span>
            {video
              ? video.status === "coached"
                ? "Démonstration · consigne prioritaire"
                : VIDEO_LABEL
              : media
                ? DEMO_LABELS[media.level] || DEMO_LABELS.variante
                : motion
                  ? DEMO_LABELS.creee
                  : breathe
                    ? "Guide respiratoire"
                    : "Anatomie humaine · vue détaillée"}
          </span>
        </div>
      )}
      {video?.status === "coached" && coaching && !small && (
        <p className="movement-media-note movement-coaching-note">
          <strong>
            {coaching.title ||
              "Ne copiez pas la rotation des mains de la vidéo IA."}
          </strong>{" "}
          {coaching.notice}
        </p>
      )}
      {!video && media && !media.exact && exercise && !small && (
        <p className="movement-media-note">
          Démonstration de <strong>{media.name}</strong>, mouvement{" "}
          {media.level === "famille" ? "de la même famille" : "très proche"}. Le
          geste de référence est le bon ; suivez les étapes et les consignes de{" "}
          <strong>{exercise.name}</strong> pour la position exacte, la prise et
          l’amplitude.
        </p>
      )}
    </div>
  );
}
