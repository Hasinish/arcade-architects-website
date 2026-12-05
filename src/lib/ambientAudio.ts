/**
 * Super-soft Web Audio API ambient architectural soundscape.
 * Generates warm, low-passed pad tones with slow breathing modulation.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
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
    this.masterGain = master;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, now);
    filter.Q.setValueAtTime(0.7, now);
    filter.connect(master);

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
    const created: Array<{ stop?: () => void; disconnect: () => void }> = [master, filter, lfo, lfoGain];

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
      this.isPlaying = false;
    }, 500);
  }
}

export const ambientAudio = new AmbientAudioEngine();
