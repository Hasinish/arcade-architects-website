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

    // Warm Cmaj9 / architectural ambient chord (C3, G3, B3, D4, E4)
    const freqs = [130.81, 196.0, 246.94, 293.66, 329.63];
    const created: Array<{ stop?: () => void; disconnect: () => void }> = [master, analyser, filter, lfo, lfoGain];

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
  }

  stop() {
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
