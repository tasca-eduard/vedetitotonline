"use client";

import styles from "./Player.module.css";

interface PlayerProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isMuted: boolean;
  isLoading: boolean;
  hasError: boolean;
  errorMessage: string;
  hasChannel: boolean;
  toggleMute: () => void;
}

export function Player({
  videoRef,
  isMuted,
  isLoading,
  hasError,
  errorMessage,
  hasChannel,
  toggleMute,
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
          <span className={styles.placeholderIcon}>▶</span>
          <span className={styles.placeholderText}>
            Selectează un canal pentru a începe
          </span>
        </div>
      )}

      {isLoading && (
        <div className={styles.overlay}>
          <div className={styles.loadingSpinner} />
        </div>
      )}

      {hasError && (
        <div className={styles.errorOverlay}>
          <span className={styles.errorIcon}>✕</span>
          <span className={styles.errorText}>{errorMessage}</span>
        </div>
      )}

      {hasChannel && !hasError && (
        <>
          <button
            className={styles.muteButton}
            onClick={toggleMute}
            title={isMuted ? "Activează sunetul" : "Dezactivează sunetul"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          {isMuted && (
            <div className={styles.mutePrompt}>
              Click 🔇 pentru sunet
            </div>
          )}
        </>
      )}
    </div>
  );
}
