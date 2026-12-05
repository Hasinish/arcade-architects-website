/**
 * Super-soft Web Audio API ambient architectural soundscape.
 * Generates warm, low-passed pad tones with slow breathing modulation.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private isPlaying = false;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;
  private chirpTimer: ReturnType<typeof setTimeout> | null = null;
  private chirpGain: GainNode | null = null;
  private nodes: Array<{ stop?: () => void; disconnect: () => void }> = [];

  start() {
    if (typeof window === 'undefined') return;
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    if (this.isPlaying && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.055, now + 1.0);
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.055, now + 1.5);
    master.connect(ctx.destination);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 32;
    analyser.smoothingTimeConstant = 0.78;

    this.masterGain = master;
    this.analyser = analyser;
    this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, now);
    filter.Q.setValueAtTime(0.7, now);
    filter.connect(analyser);
    analyser.connect(master);

    // Subtle slow LFO on filter cutoff for organic studio breathing
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, now);
    lfoGain.gain.setValueAtTime(110, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    // Soft distant bird-chirp bus routed into analyser & master (whisper-quiet)
    const chirpBus = ctx.createGain();
    chirpBus.gain.setValueAtTime(0.22, now);
    const chirpFilter = ctx.createBiquadFilter();
    chirpFilter.type = 'lowpass';
    chirpFilter.frequency.setValueAtTime(3200, now);
    chirpBus.connect(chirpFilter);
    chirpFilter.connect(analyser);
    this.chirpGain = chirpBus;

    // Warm Cmaj9 / architectural ambient chord (C3, G3, B3, D4, E4)
    const freqs = [130.81, 196.0, 246.94, 293.66, 329.63];
    const created: Array<{ stop?: () => void; disconnect: () => void }> = [
      master,
      analyser,
      filter,
      lfo,
      lfoGain,
      chirpBus,
      chirpFilter,
    ];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);

      voiceGain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.16, now);
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(now);
      created.push(osc, voiceGain);
    });

    this.nodes = created;
    this.isPlaying = true;
    this.scheduleChirp();
  }

  private scheduleChirp() {
    if (!this.isPlaying || !this.ctx || !this.chirpGain) return;
    const delayMs = 2600 + Math.random() * 4200;
    this.chirpTimer = setTimeout(() => {
      if (!this.isPlaying || !this.ctx || !this.chirpGain) return;
      this.playSoftChirpCluster(this.ctx, this.chirpGain);
      this.scheduleChirp();
    }, delayMs);
  }

  private playSoftChirpCluster(ctx: AudioContext, dest: GainNode) {
    const baseTime = ctx.currentTime + 0.02;
    const notes = 2 + Math.floor(Math.random() * 2); // 2–3 gentle chirps
    const baseFreq = 2100 + Math.random() * 1100;

    for (let i = 0; i < notes; i++) {
      const start = baseTime + i * (0.11 + Math.random() * 0.06);
      const dur = 0.065 + Math.random() * 0.035;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'sine';
      const f0 = baseFreq * (0.94 + Math.random() * 0.12);
      const fPeak = f0 * (1.18 + Math.random() * 0.16);
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(fPeak, start + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.98, start + dur);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.045, start + dur * 0.28);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(env);
      env.connect(dest);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }
  }

  stop() {
    if (this.chirpTimer) {
      clearTimeout(this.chirpTimer);
      this.chirpTimer = null;
    }
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);

    this.stopTimer = setTimeout(() => {
      this.nodes.forEach((n) => {
        try {
          n.stop?.();
          n.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      this.nodes = [];
      this.masterGain = null;
      this.analyser = null;
      this.chirpGain = null;
      this.freqData = null;
      this.isPlaying = false;
    }, 500);
  }

  /** Returns normalized [0.25..1] levels for 4 visualizer bars with continuous motion + live music reactivity. */
  getBarLevels(nowMs: number): [number, number, number, number] {
    const t = nowMs * 0.0055;
    const wave = (phase: number, base: number) =>
      base + 0.28 * Math.sin(t + phase) + 0.16 * Math.cos(t * 1.65 + phase * 1.4);

    if (this.analyser && this.freqData && this.isPlaying) {
      this.analyser.getByteFrequencyData(this.freqData);
      const bins = [1, 2, 3, 4];
      return [
        Math.min(1, Math.max(0.26, wave(0.0, 0.48) * 0.6 + (this.freqData[bins[0]] / 255) * 0.55)),
        Math.min(1, Math.max(0.26, wave(1.1, 0.58) * 0.6 + (this.freqData[bins[1]] / 255) * 0.55)),
        Math.min(1, Math.max(0.26, wave(2.2, 0.52) * 0.6 + (this.freqData[bins[2]] / 255) * 0.55)),
        Math.min(1, Math.max(0.26, wave(3.3, 0.62) * 0.6 + (this.freqData[bins[3]] / 255) * 0.55)),
      ];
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
