import type { SoundMood } from '../data/demoData';

class ArdaSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private stopCurrent: (() => void) | null = null;
  private muted = false;
  private volume = 0.22;
  private currentMood: SoundMood | null = null;
  private timer: number | null = null;

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.25);
    }
  }

  public isMuted() {
    return this.muted;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(0.6, v));
    if (this.master && this.ctx && !this.muted) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.15);
    }
  }

  public getVolume() {
    return this.volume;
  }

  public playChime(freq = 528) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  public playMood(mood: SoundMood) {
    if (this.currentMood === mood && this.stopCurrent) return;
    this.stop();
    this.currentMood = mood;
    this.unlock();
    if (!this.ctx || !this.master) return;

    const ctx = this.ctx;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.4);
    bus.connect(this.master);

    const nodes: AudioNode[] = [bus];
    const oscs: OscillatorNode[] = [];

    const addPad = (freqs: number[], type: OscillatorType, level: number, cutoff: number) => {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      filter.connect(bus);
      nodes.push(filter);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = f;
        osc.detune.value = (idx % 2 === 0 ? -1 : 1) * 4;
        g.gain.value = level / freqs.length;
        osc.connect(g);
        g.connect(filter);
        osc.start();
        oscs.push(osc);
        nodes.push(g);
      });
    };

    if (mood === 'elven') {
      // Pad etéreo Dórico/Lórien + harpa pentatônica suave em loop lento
      addPad([146.83, 220, 293.66, 349.23], 'sine', 0.24, 900);
      const scale = [440, 523.25, 587.33, 659.25, 783.99, 880];
      let step = 0;
      this.timer = window.setInterval(() => {
        if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 1400;
        o.type = 'triangle';
        o.frequency.value = scale[(step * 2 + (step % 3)) % scale.length];
        step += 1;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.05, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        o.connect(f);
        f.connect(g);
        g.connect(bus);
        o.start(now);
        o.stop(now + 2.5);
      }, 1900);
    } else if (mood === 'tavern') {
      // Calor suave de bordão acústico + crepitar discreto
      addPad([130.81, 196.0, 261.63], 'triangle', 0.16, 480);
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0];
      let idx = 0;
      this.timer = window.setInterval(() => {
        if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.value = scale[idx % scale.length];
        idx += 2;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.035, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        o.connect(g);
        g.connect(bus);
        o.start(now);
        o.stop(now + 1.6);
      }, 2400);
    } else if (mood === 'council') {
      addPad([174.61, 261.63, 349.23, 440.0], 'sine', 0.2, 820);
    } else if (mood === 'forge') {
      addPad([73.42, 110.0, 146.83], 'sawtooth', 0.14, 240);
    } else if (mood === 'cavern') {
      addPad([82.41, 123.47, 164.81], 'triangle', 0.16, 310);
    } else {
      // mordor
      addPad([65.41, 98.0, 130.81], 'sawtooth', 0.14, 210);
    }

    this.stopCurrent = () => {
      if (this.timer !== null) {
        clearInterval(this.timer);
        this.timer = null;
      }
      const t = ctx.currentTime;
      try {
        bus.gain.setTargetAtTime(0.0001, t, 0.2);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // ignore
          }
        });
        nodes.forEach((n) => {
          try {
            n.disconnect();
          } catch {
            // ignore
          }
        });
      }, 500);
    };
  }

  public stop() {
    if (this.stopCurrent) {
      this.stopCurrent();
      this.stopCurrent = null;
    }
    this.currentMood = null;
  }
}

export const soundEngine = new ArdaSoundEngine();
