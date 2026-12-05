const MUSIC_VOLUME = 0.28; // 28%
const BIRD_VOLUME = 0.14;  // 14%

/**
 * Ambient audio controller: preloads & plays /assets/ambient.mp3 (28%) + /assets/bird.mp3 (14%).
 */
class AmbientAudioEngine {
  private trackEl: HTMLAudioElement | null = null;
  private birdEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private isMuted = false;

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  private ensureElements() {
    if (typeof window === 'undefined') return;
    if (!this.trackEl) {
      const track = new Audio('/assets/ambient.mp3');
      track.loop = true;
      track.preload = 'auto';
      track.volume = MUSIC_VOLUME;
      this.trackEl = track;
    }
    if (!this.birdEl) {
      const bird = new Audio('/assets/bird.mp3');
      bird.loop = true;
      bird.preload = 'auto';
      bird.volume = BIRD_VOLUME;
      this.birdEl = bird;
    }
  }

  private preloadEl(el: HTMLAudioElement | null, timeoutMs: number): Promise<void> {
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

  /** Preload both /assets/ambient.mp3 and /assets/bird.mp3 during Preloader. */
  preload(timeoutMs = 8000): Promise<void> {
    this.ensureElements();
    return Promise.all([
      this.preloadEl(this.trackEl, timeoutMs),
      this.preloadEl(this.birdEl, timeoutMs),
    ]).then(() => undefined);
  }

  startIfUnmuted() {
    if (!this.isMuted) {
      this.start();
    }
  }

  start() {
    if (typeof window === 'undefined') return;
    this.ensureElements();

    if (this.trackEl) {
      this.trackEl.volume = MUSIC_VOLUME;
      if (this.trackEl.paused) {
        void this.trackEl.play().catch(() => {});
      }
    }
    if (this.birdEl) {
      this.birdEl.volume = BIRD_VOLUME;
      if (this.birdEl.paused) {
        void this.birdEl.play().catch(() => {});
      }
    }
    this.isPlaying = true;
  }

  stop() {
    if (this.trackEl && !this.trackEl.paused) {
      this.trackEl.pause();
    }
    if (this.birdEl && !this.birdEl.paused) {
      this.birdEl.pause();
    }
    this.isPlaying = false;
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
