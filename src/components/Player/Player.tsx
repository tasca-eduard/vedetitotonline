"use client";

import { Volume2, VolumeX, Volume1, Play, X, Loader } from "lucide-react";
import styles from "./Player.module.css";

interface PlayerProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isMuted: boolean;
  volume: number;
  isLoading: boolean;
  hasError: boolean;
  errorMessage: string;
  hasChannel: boolean;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
}

function VolumeIcon({ isMuted, volume }: { isMuted: boolean; volume: number }) {
  if (isMuted || volume === 0) return <VolumeX size={20} />;
  if (volume < 0.5) return <Volume1 size={20} />;
  return <Volume2 size={20} />;
}

export function Player({
  videoRef,
  isMuted,
  volume,
  isLoading,
  hasError,
  errorMessage,
  hasChannel,
  toggleMute,
  setVolume,
}: PlayerProps) {
  return (
    <div className={styles.playerContainer}>
      <video
        ref={videoRef}
        className={styles.video}
        playsInline
        autoPlay
        muted
      />

      {!hasChannel && (
        <div className={styles.placeholder}>
          <Play size={48} strokeWidth={1.5} />
          <span className={styles.placeholderText}>
            Selecteaza un canal pentru a incepe
          </span>
        </div>
      )}

      {isLoading && (
        <div className={styles.overlay}>
          <Loader size={40} className={styles.loadingSpinner} />
        </div>
      )}

      {hasError && (
        <div className={styles.errorOverlay}>
          <X size={32} className={styles.errorIcon} />
          <span className={styles.errorText}>{errorMessage}</span>
        </div>
      )}

      {hasChannel && !hasError && (
        <div className={styles.controls}>
          <button
            className={styles.muteButton}
            onClick={toggleMute}
            title={isMuted ? "Activeaza sunetul" : "Dezactiveaza sunetul"}
          >
            <VolumeIcon isMuted={isMuted} volume={volume} />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className={styles.volumeSlider}
            title={`Volum: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
          />
        </div>
      )}
    </div>
  );
}
