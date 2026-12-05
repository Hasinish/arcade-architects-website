const MUSIC_VOLUME = 1.0; // 100%

/**
 * Ambient audio controller: preloads & plays /assets/ambient.mp3 (100%).
 */
class AmbientAudioEngine {
  private trackEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private isMuted = false;
  private inFlightStart: Promise<boolean> | null = null;
  private listeners = new Set<() => void>();

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  private ensureTrack() {
    if (typeof window === 'undefined') return;
    if (!this.trackEl) {
      const track = new Audio('/assets/ambient.mp3');
      track.loop = true;
      track.preload = 'auto';
      track.volume = MUSIC_VOLUME;
      track.addEventListener('play', () => {
        if (!this.isPlaying) {
          this.isPlaying = true;
          this.notify();
        }
      });
      track.addEventListener('pause', () => {
        if (this.isPlaying) {
          this.isPlaying = false;
          this.notify();
        }
      });
      this.trackEl = track;
    }
  }

  /** Preload /assets/ambient.mp3 in the background (never blocks iOS Safari). */
  preload(): void {
    this.ensureTrack();
    const el = this.trackEl;
    if (el && el.readyState === 0) {
      el.load();
    }
  }

  startIfUnmuted() {
    if (!this.isMuted) {
      void this.start();
    }
  }

  async start(): Promise<boolean> {
    if (typeof window === 'undefined' || this.isMuted) return false;
    if (this.inFlightStart) return this.inFlightStart;
    this.ensureTrack();

    const track = this.trackEl;
    if (!track) return false;

    track.volume = MUSIC_VOLUME;
    if (!track.paused) {
      if (!this.isPlaying) {
        this.isPlaying = true;
        this.notify();
      }
      return true;
    }

    this.inFlightStart = track
      .play()
      .then(() => {
        if (this.isMuted) {
          track.pause();
          this.isPlaying = false;
          this.notify();
          return false;
        }
        this.isPlaying = true;
        this.notify();
        return true;
      })
      .catch(() => {
        this.isPlaying = false;
        this.notify();
        return false;
      })
      .finally(() => {
        this.inFlightStart = null;
      });

    return this.inFlightStart;
  }

  stop() {
    if (this.trackEl && !this.trackEl.paused) {
      this.trackEl.pause();
    }
    if (this.isPlaying) {
      this.isPlaying = false;
      this.notify();
    }
  }

  /** Returns normalized [0.26..1] levels for the 4 Navbar visualizer bars while audio is active. */
  getBarLevels(nowMs: number): [number, number, number, number] {
    const t = nowMs * 0.0055;
    const wave = (phase: number, base: number) =>
      base + 0.28 * Math.sin(t + phase) + 0.16 * Math.cos(t * 1.65 + phase * 1.4);

    if (!this.isPlaying) {
      return [0.35, 0.72, 0.48, 0.82];
    }

    return [
      Math.min(1, Math.max(0.26, wave(0.0, 0.48))),
      Math.min(1, Math.max(0.26, wave(1.1, 0.64))),
      Math.min(1, Math.max(0.26, wave(2.2, 0.52))),
      Math.min(1, Math.max(0.26, wave(3.3, 0.7))),
    ];
  }
}

export const ambientAudio = new AmbientAudioEngine();
