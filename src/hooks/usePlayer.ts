"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import Hls from "hls.js";
import { getStreamUrl, getProxiedUrl, getFallbackUrls } from "@/lib/stream-url";
import type { Channel } from "@/lib/types";

interface UsePlayerReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isMuted: boolean;
  volume: number;
  isLoading: boolean;
  hasError: boolean;
  errorMessage: string;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
  loadChannel: (channel: Channel) => void;
}

export function usePlayer(): UsePlayerReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolumeState] = useState(0.8);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const destroyHls = useCallback(() => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
  }, []);

  const attemptPlay = useCallback(async (video: HTMLVideoElement) => {
    try {
      video.muted = false;
      await video.play();
      setIsMuted(false);
    } catch {
      video.muted = true;
      try {
        await video.play();
        setIsMuted(true);
      } catch {
        // autoplay completely blocked
      }
    }
  }, []);

  const loadSource = useCallback(
    (url: string, onError?: () => void) => {
      const video = videoRef.current;
      if (!video) return;

      setIsLoading(true);
      setHasError(false);
      setErrorMessage("");
      destroyHls();

      // Safari/iOS: native HLS
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = url;
        video.addEventListener(
          "loadedmetadata",
          () => {
            setIsLoading(false);
            attemptPlay(video);
          },
          { once: true }
        );
        video.addEventListener(
          "error",
          () => {
            if (onError) {
              onError();
            } else {
              setIsLoading(false);
              setHasError(true);
              setErrorMessage("Stream indisponibil");
            }
          },
          { once: true }
        );
        return;
      }

      // Chrome/Firefox/Edge: hls.js
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          maxBufferLength: 10,
          maxMaxBufferLength: 30,
        });
        hlsRef.current = hls;

        hls.loadSource(url);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setIsLoading(false);
          attemptPlay(video);
        });

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            if (onError) {
              onError();
            } else {
              setIsLoading(false);
              setHasError(true);
              setErrorMessage(
                data.type === Hls.ErrorTypes.NETWORK_ERROR
                  ? "Eroare de rețea"
                  : "Stream indisponibil"
              );
            }
          }
        });
        return;
      }

      // No HLS support
      setIsLoading(false);
      setHasError(true);
      setErrorMessage("Browser incompatibil");
    },
    [destroyHls, attemptPlay]
  );

  const loadChannel = useCallback(
    (channel: Channel) => {
      const directUrl = getStreamUrl(channel, false);
      const proxyUrl = getStreamUrl(channel, true);
      const fallbacks = getFallbackUrls(channel);

      // If channel needs proxy, go straight to proxy
      if (channel.needsProxy || channel.httpOnly) {
        const tryFallbacks = (index: number) => {
          if (index < fallbacks.length) {
            loadSource(fallbacks[index], () => tryFallbacks(index + 1));
          } else {
            loadSource(proxyUrl); // last attempt, show error if fails
          }
        };

        loadSource(proxyUrl, () => tryFallbacks(0));
        return;
      }

      // Try direct first, then proxy, then fallbacks
      loadSource(directUrl, () => {
        const tryFallbacks = (index: number) => {
          if (index < fallbacks.length) {
            loadSource(fallbacks[index], () => tryFallbacks(index + 1));
          }
          // all failed, error already shown from proxyUrl attempt
        };

        loadSource(proxyUrl, () => tryFallbacks(0));
      });
    },
    [loadSource]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const setVolume = useCallback((val: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.max(0, Math.min(1, val));
    video.volume = clamped;
    setVolumeState(clamped);
    if (clamped === 0) {
      video.muted = true;
      setIsMuted(true);
    } else if (video.muted) {
      video.muted = false;
      setIsMuted(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      destroyHls();
    };
  }, [destroyHls]);

  return {
    videoRef,
    isMuted,
    volume,
    isLoading,
    hasError,
    errorMessage,
    toggleMute,
    setVolume,
    loadChannel,
  };
}
