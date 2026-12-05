import React, { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ambientAudio } from '../lib/ambientAudio';

interface SoundContextValue {
  isMuted: boolean;
  isPlaying: boolean;
  toggleMute: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export const SoundProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(() => ambientAudio.getIsPlaying());
  const isMutedRef = useRef(false);
  isMutedRef.current = isMuted;

  useEffect(() => {
    return ambientAudio.subscribe(() => {
      setIsPlaying(ambientAudio.getIsPlaying());
    });
  }, []);

  const toggleMute = useCallback(() => {
    // If browser blocked autoplay and audio hasn't started yet, first tap starts music instead of muting!
    if (!isMutedRef.current && !ambientAudio.getIsPlaying()) {
      ambientAudio.setMuted(false);
      void ambientAudio.start();
      return;
    }

    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      ambientAudio.setMuted(next);
      if (next) {
        ambientAudio.stop();
      } else {
        void ambientAudio.start();
      }
      return next;
    });
  }, []);

  // Browser autoplay policy: keep trying on click/touch/scroll/key until audio actually unlocks
  useEffect(() => {
    const events = ['click', 'pointerup', 'touchstart', 'touchend', 'keydown', 'wheel'] as const;

    const cleanup = () => {
      events.forEach((ev) => window.removeEventListener(ev, unlockOnGesture));
    };

    const unlockOnGesture = async () => {
      if (isMutedRef.current) return;
      const started = await ambientAudio.start();
      if (started) {
        cleanup();
      }
    };

    events.forEach((ev) => window.addEventListener(ev, unlockOnGesture, { passive: true }));

    return () => {
      cleanup();
      ambientAudio.stop();
    };
  }, []);

  return (
    <SoundContext.Provider value={{ isMuted, isPlaying, toggleMute }}>
      {children}
    </SoundContext.Provider>
  );
};

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error('useSound must be used within SoundProvider');
  }
  return ctx;
}
