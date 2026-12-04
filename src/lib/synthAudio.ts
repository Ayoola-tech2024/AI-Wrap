/**
 * Zero-dependency Web Audio API ambient lo-fi/synth pulse engine for the 6-slide Story Player.
 * Always starts muted by default and only initializes AudioContext upon explicit user tap.
 */
export class StorySynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private step = 0;
  private active = false;

  // Warm D-minor / F-major pentatonic synth arpeggio frequencies (Hz)
  private readonly arpNotes = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 261.63];
  private readonly bassNotes = [73.42, 73.42, 87.31, 87.31, 65.41, 65.41, 82.41, 73.42];

  isRunning(): boolean {
    return this.active;
  }

  start(): boolean {
    if (this.active) return true;
    if (typeof window === 'undefined') return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.065;
        this.masterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      this.active = true;
      this.step = 0;
      this.triggerStep();
      // ~108 BPM eighth-note pulse (~278ms)
      this.intervalId = window.setInterval(() => {
        if (this.active) this.triggerStep();
      }, 278);

      return true;
    } catch {
      this.active = false;
      return false;
    }
  }

  stop(): void {
    this.active = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => {});
    }
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }

  private triggerStep(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const idx = this.step % 8;

    // 1. Subtle soft synth pluck
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.arpNotes[idx], now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1250, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.24);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.27);

    // 2. Warm sub pulse on beats 0 and 4
    if (idx === 0 || idx === 4) {
      const bass = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bass.type = 'sine';
      const bassFreq = this.bassNotes[Math.floor(this.step / 4) % this.bassNotes.length];
      bass.frequency.setValueAtTime(bassFreq, now);

      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.65, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      bass.connect(bassGain);
      bassGain.connect(this.masterGain);
      bass.start(now);
      bass.stop(now + 0.47);
    }

    this.step++;
  }
}
