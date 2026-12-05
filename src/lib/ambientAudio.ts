const MUSIC_VOLUME = 1.0; // 100%

/**
 * Ambient audio controller: preloads & plays /assets/ambient.mp3 (100%).
 */
class AmbientAudioEngine {
  private trackEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private isMuted = false;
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
      this.trackEl = track;
    }
  }

  /** Preload /assets/ambient.mp3 during Preloader. */
  preload(timeoutMs = 8000): Promise<void> {
    this.ensureTrack();
    const el = this.trackEl;
    if (!el || el.readyState >= 3) return Promise.resolve();
    return new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        el.removeEventListener('canplay', done);
        el.removeEventListener('canplaythrough', done);
        el.removeEventListener('error', done);
        resolve();
      };
      const timer = setTimeout(done, timeoutMs);
      el.addEventListener('canplay', done, { once: true });
      el.addEventListener('canplaythrough', done, { once: true });
      el.addEventListener('error', done, { once: true });
      el.load();
    });
  }

  startIfUnmuted() {
    if (!this.isMuted) {
      this.start();
    }
  }

  async start(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    this.ensureTrack();

    if (this.trackEl) {
      this.trackEl.volume = MUSIC_VOLUME;
      if (!this.trackEl.paused) {
        if (!this.isPlaying) {
          this.isPlaying = true;
          this.notify();
        }
        return true;
      }
      try {
        await this.trackEl.play();
        this.isPlaying = true;
        this.notify();
        return true;
      } catch {
        this.isPlaying = false;
        this.notify();
        return false;
      }
    }
    return false;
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
