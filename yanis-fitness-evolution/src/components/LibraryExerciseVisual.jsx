import React, { useEffect, useRef, useState } from "react";
import { assetSrc } from "../engine/utils.js";
import { videoFor } from "../data/exercise-videos.js";
import { exerciseGif, gifThumb } from "../data/media.js";
import { Icon } from "./ui.jsx";

// Une seule fiche conserve sa vidéo en mémoire tant qu'elle est à l'écran.
// Les autres conservent le poster. Le GIF ne sert plus que de repli pour les
// fiches sans clip : la carte et la fiche ouverte montrent la même source.
export default function LibraryExerciseVisual({ exercise, onOpen, reducedMotion }) {
  const video = videoFor(exercise);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const hasVideo = !!video && !failed;

  useEffect(() => {
    setFailed(false);
    setVisible(false);
  }, [exercise.id, video?.src]);

  useEffect(() => {
    const node = ref.current;
    if (!node || !hasVideo) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [exercise.id, hasVideo]);

  useEffect(() => {
    const node = ref.current;
    if (!node || !hasVideo) return;
    const updatePlayback = () => {
      if (visible && !reducedMotion && !document.hidden) {
        const promise = node.play();
        promise?.catch(() => {});
      } else {
        node.pause();
      }
    };
    updatePlayback();
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      document.removeEventListener("visibilitychange", updatePlayback);
      node.pause();
    };
  }, [hasVideo, visible, reducedMotion, video?.src]);

  // Un GIF animé ne doit pas tourner dans une carte : avec un mouvement réduit
  // ou en repli, on affiche sa première image. Une fiche sans clip garde son GIF.
  const gif = exerciseGif(exercise);
  const animatedGif = gif && !reducedMotion ? gif : null;
  const fallback = assetSrc(
    gif
      ? gifThumb(gif)
      : `/human/${["dos", "fes", "isc", "moy", "tri", "lom", "epP"].includes(exercise.muscle) ? "back" : "front"}-card.webp`,
  );

  return (
    <button
      className="exercise-card-visual"
      onClick={() => onOpen(exercise.id)}
      aria-label={`Démonstration ${exercise.name}`}
    >
      {hasVideo ? (
        <video
          ref={ref}
          className="library-video-preview"
          src={visible && !reducedMotion ? assetSrc(video.src) : undefined}
          poster={video.poster ? assetSrc(video.poster) : undefined}
          preload="none"
          autoPlay={visible && !reducedMotion}
          muted
          loop
          playsInline
          aria-hidden="true"
          onError={() => {
            if (visible && !reducedMotion) setFailed(true);
          }}
        />
      ) : (
        <img
          className={gif ? undefined : "library-anatomy-preview"}
          loading="lazy"
          src={fallback}
          alt=""
          onError={(event) => {
            const image = event.currentTarget;
            if (!image.dataset.fallback && animatedGif) {
              image.dataset.fallback = "gif";
              image.src = assetSrc(animatedGif);
            } else if (image.dataset.fallback !== "anatomy") {
              image.dataset.fallback = "anatomy";
              image.src = assetSrc(`/human/${["dos", "fes", "isc", "moy", "tri", "lom", "epP"].includes(exercise.muscle) ? "back" : "front"}-card.webp`);
            }
          }}
        />
      )}
      <span className="play-circle"><Icon name="Play" size={16} /></span>
      <span className="visual-label">
        {hasVideo ? "DÉMONSTRATION · AVEC CONSIGNE" : gif ? "GUIDE HUMAIN · SANS CLIP" : "ANATOMIE RÉALISTE"}
      </span>
    </button>
  );
}
