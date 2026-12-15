/**
 * Lightweight Web Audio API synthesizer for game sound effects.
 * Requires no external audio files and respects user mute preference.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTick() {
    this.playTone(660, 0.05, 'triangle', 0.06);
  }

  playUrgentTick() {
    this.playTone(880, 0.07, 'square', 0.08);
  }

  playLockIn() {
    this.playTone(523.25, 0.09, 'sine', 0.12, 0);
    this.playTone(783.99, 0.16, 'sine', 0.14, 0.08);
  }

  playBust() {
    this.playTone(220, 0.18, 'sawtooth', 0.12, 0);
    this.playTone(155, 0.3, 'sawtooth', 0.12, 0.14);
  }

  playSafeLanding() {
    this.playTone(440, 0.11, 'sine', 0.11, 0);
    this.playTone(587.33, 0.2, 'triangle', 0.12, 0.08);
  }

  playEdgeFall() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.38);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  playRevealHigh() {
    this.playTone(523.25, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.12, 0.09);
    this.playTone(783.99, 0.14, 'triangle', 0.14, 0.18);
    this.playTone(1046.5, 0.28, 'sine', 0.16, 0.27);
  }

  playPodium() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.14, idx * 0.1);
    });
  }
}

export const sound = new SoundManager();
