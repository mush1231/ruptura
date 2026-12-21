import type { WeaponCategory } from './types';

/**
 * Síntese sonora procedural 100% Web Audio API para FRATURA (sem arquivos externos).
 */
export class ProceduralAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private volume = 0.55;
  private muted = false;

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
  }

  public setMuted(m: boolean): void {
    this.muted = m;
  }

  public unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    } catch {
      this.ctx = null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 0.6;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private canPlay(): boolean {
    return !this.muted && this.volume > 0.005 && !!this.ctx && this.ctx.state === 'running';
  }

  public playShot(category: WeaponCategory, silenced = false): void {
    if (!this.canPlay() || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const pitchJitter = 0.94 + Math.random() * 0.12;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();

    let dur = 0.14;
    let peak = 0.34;
    let freq = 1400;
    let punchFreq = 160;

    switch (category) {
      case 'pistolas':
        dur = silenced ? 0.085 : 0.13;
        peak = silenced ? 0.18 : 0.3;
        freq = silenced ? 950 : 1800;
        punchFreq = silenced ? 210 : 180;
        break;
      case 'submetralhadoras':
        dur = 0.095;
        peak = 0.26;
        freq = 2100;
        punchFreq = 200;
        break;
      case 'escopetas':
        dur = 0.28;
        peak = 0.52;
        freq = 900;
        punchFreq = 95;
        break;
      case 'rifles':
        dur = 0.16;
        peak = 0.4;
        freq = 1450;
        punchFreq = 145;
        break;
      case 'precisao':
        dur = 0.38;
        peak = 0.55;
        freq = 1150;
        punchFreq = 82;
        break;
      case 'pesada':
        dur = 0.19;
        peak = 0.42;
        freq = 1250;
        punchFreq = 120;
        break;
      case 'corpo_a_corpo':
        this.playKnifeSwing();
        return;
    }

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * pitchJitter, now);
    filter.Q.setValueAtTime(category === 'escopetas' ? 0.65 : 1.1, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak * this.volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + dur + 0.02);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(punchFreq * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + dur * 0.65);

    oscGain.gain.setValueAtTime(peak * 0.85 * this.volume, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.7);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur * 0.75);
  }

  public playKnifeSwing(): void {
    if (!this.canPlay() || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
    filter.Q.setValueAtTime(2.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18 * this.volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.16);
  }

  public playHit(headshot: boolean, kill: boolean): void {
    if (!this.canPlay() || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (headshot) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.exponentialRampToValueAtTime(2150, now + 0.055);
      gain.gain.setValueAtTime(0.28 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (kill ? 0.24 : 0.13));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.06);
      gain.gain.setValueAtTime(0.16 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    if (kill) {
      const kOsc = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kOsc.type = 'triangle';
      kOsc.frequency.setValueAtTime(headshot ? 880 : 520, now + 0.02);
      kOsc.frequency.exponentialRampToValueAtTime(headshot ? 1320 : 660, now + 0.18);
      kGain.gain.setValueAtTime(0.2 * this.volume, now + 0.02);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      kOsc.connect(kGain);
      kGain.connect(this.ctx.destination);
      kOsc.start(now + 0.02);
      kOsc.stop(now + 0.3);
    }
  }

  public playReload(): void {
    if (!this.canPlay() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = [560, 420, 740];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.045 * this.volume, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.045);
    });
  }

  public playEquip(): void {
    if (!this.canPlay() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.06);
    g.gain.setValueAtTime(0.07 * this.volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playFootstep(crouching: boolean): void {
    if (!this.canPlay() || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(crouching ? 260 : 420 + Math.random() * 140, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime((crouching ? 0.025 : 0.065) * this.volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.08);
  }

  public playPing(): void {
    if (!this.canPlay() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.setValueAtTime(1240, now + 0.06);
    g.gain.setValueAtTime(0.12 * this.volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playEmptyClick(): void {
    if (!this.canPlay() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    g.gain.setValueAtTime(0.06 * this.volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
