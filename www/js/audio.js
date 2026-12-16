/* Urinight Pro — 100% synthesized Web Audio sound effects (no audio files) */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const AC = root.AudioContext || root.webkitAudioContext;

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
      this.muted = false;
      this.vol = 0.62;
      this.stream = null;
      this.wind = null;
      this.fan = null;
      this.paused = false;
      this._last = {};
    }

    init() {
      if (this.ctx || !AC) return this.ctx;
      try {
        const ctx = new AC();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.gain.value = this.muted ? 0 : this.vol;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5;
        comp.attack.value = 0.004; comp.release.value = 0.22;
        this.master.connect(comp); comp.connect(ctx.destination);
        // 2 second reusable white-noise buffer
        const len = Math.floor(ctx.sampleRate * 2);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
        this._buildLoops();
      } catch (e) { this.ctx = null; }
      return this.ctx;
    }

    unlock() {
      const ctx = this.init();
      if (ctx && ctx.state === 'suspended' && !this.paused) { ctx.resume().catch(function () {}); }
      return ctx;
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(this.muted ? 0 : this.vol, t, 0.025);
      }
    }

    _can() { return !!(this.ctx && this.master); }
    _now(when) { return this.ctx.currentTime + (when || 0); }

    _throttle(key, ms) {
      const t = (root.performance && performance.now) ? performance.now() : Date.now();
      if (this._last[key] && t - this._last[key] < ms) return true;
      this._last[key] = t; return false;
    }

    /* ---------- reusable continuous loops ---------- */
    _buildLoops() {
      const ctx = this.ctx;
      // Stream noise layer
      const sNoise = ctx.createBufferSource(); sNoise.buffer = this.noiseBuf; sNoise.loop = true;
      const sFilter = ctx.createBiquadFilter(); sFilter.type = 'bandpass'; sFilter.frequency.value = 1250; sFilter.Q.value = 0.9;
      const sGain = ctx.createGain(); sGain.gain.value = 0.0001;
      sNoise.connect(sFilter); sFilter.connect(sGain); sGain.connect(this.master);
      // Trickle oscillator
      const sOsc = ctx.createOscillator(); sOsc.type = 'sine'; sOsc.frequency.value = 230;
      const sOsc2 = ctx.createOscillator(); sOsc2.type = 'triangle'; sOsc2.frequency.value = 345;
      const sOscGain = ctx.createGain(); sOscGain.gain.value = 0.0001;
      const sLfo = ctx.createOscillator(); sLfo.type = 'sine'; sLfo.frequency.value = 17;
      const sLfoGain = ctx.createGain(); sLfoGain.gain.value = 46;
      sLfo.connect(sLfoGain); sLfoGain.connect(sOsc.frequency);
      const sLfoGain2 = ctx.createGain(); sLfoGain2.gain.value = 28;
      sLfo.connect(sLfoGain2); sLfoGain2.connect(sOsc2.frequency);
      sOsc.connect(sOscGain); sOsc2.connect(sOscGain); sOscGain.connect(this.master);
      sNoise.start(); sOsc.start(); sOsc2.start(); sLfo.start();
      this.stream = { sGain: sGain, sFilter: sFilter, sOsc: sOsc, sOsc2: sOsc2, sOscGain: sOscGain, active: false, level: 0 };

      // Wind ambience loop
      const wNoise = ctx.createBufferSource(); wNoise.buffer = this.noiseBuf; wNoise.loop = true;
      const wFilter = ctx.createBiquadFilter(); wFilter.type = 'bandpass'; wFilter.frequency.value = 320; wFilter.Q.value = 0.55;
      const wGain = ctx.createGain(); wGain.gain.value = 0.0001;
      wNoise.connect(wFilter); wFilter.connect(wGain); wGain.connect(this.master);
      wNoise.start();
      this.wind = { gain: wGain, filter: wFilter, active: false };

      // Fan motor loop
      const fNoise = ctx.createBufferSource(); fNoise.buffer = this.noiseBuf; fNoise.loop = true;
      const fFilter = ctx.createBiquadFilter(); fFilter.type = 'bandpass'; fFilter.frequency.value = 150; fFilter.Q.value = 0.7;
      const fGain = ctx.createGain(); fGain.gain.value = 0.0001;
      fNoise.connect(fFilter); fFilter.connect(fGain); fGain.connect(this.master);
      fNoise.start();
      this.fan = { gain: fGain, filter: fFilter, active: false };
    }

    updateStream(firing, pressure) {
      if (!this._can() || !this.stream) return;
      const s = this.stream, t = this.ctx.currentTime;
      const on = firing && !this.paused;
      if (on) {
        const p = Math.max(0.05, Math.min(1, pressure));
        s.active = true;
        s.sGain.gain.setTargetAtTime(0.05 + 0.11 * p, t, 0.05);
        s.sFilter.frequency.setTargetAtTime(620 + 1500 * p, t, 0.08);
        s.sOsc.frequency.setTargetAtTime(185 + 95 * p, t, 0.08);
        s.sOsc2.frequency.setTargetAtTime(280 + 160 * p, t, 0.08);
        s.sOscGain.gain.setTargetAtTime(0.012 + 0.02 * p, t, 0.08);
      } else {
        s.active = false;
        s.sGain.gain.setTargetAtTime(0.0001, t, 0.045);
        s.sOscGain.gain.setTargetAtTime(0.0001, t, 0.045);
      }
    }

    updateWind(mps, active) {
      if (!this._can() || !this.wind) return;
      const w = this.wind, t = this.ctx.currentTime;
      const a = Math.abs(mps || 0);
      const on = active && !this.paused;
      w.active = on;
      const g = on ? Math.min(0.13, 0.008 + a * 0.021) : 0.0001;
      w.gain.gain.setTargetAtTime(g, t, 0.18);
      w.filter.frequency.setTargetAtTime(230 + Math.min(420, a * 62), t, 0.25);
    }

    updateFan(level) {
      if (!this._can() || !this.fan) return;
      const f = this.fan, t = this.ctx.currentTime;
      const on = level > 0 && !this.paused;
      f.gain.gain.setTargetAtTime(on ? 0.045 * level : 0.0001, t, 0.18);
      f.filter.frequency.setTargetAtTime(on ? 135 + 35 * level : 150, t, 0.2);
    }

    setPaused(paused) {
      this.paused = !!paused;
      if (this.ctx) {
        const t = this.ctx.currentTime;
        if (this.stream) {
          this.stream.sGain.gain.setTargetAtTime(0.0001, t, 0.03);
          this.stream.sOscGain.gain.setTargetAtTime(0.0001, t, 0.03);
        }
        if (this.wind) this.wind.gain.gain.setTargetAtTime(0.0001, t, 0.03);
        if (this.fan) this.fan.gain.gain.setTargetAtTime(0.0001, t, 0.03);
        if (this.paused) { try { this.ctx.suspend(); } catch (e) {} }
        else { this.ctx.resume().catch(function () {}); }
      }
    }

    /* ---------- one-shot synth helpers ---------- */
    _tone(o) {
      if (!this._can() || this.muted) return;
      const ctx = this.ctx, t0 = this._now(o.when || 0);
      const osc = ctx.createOscillator();
      osc.type = o.type || 'sine';
      const f0 = Math.max(20, o.freq), f1 = Math.max(20, o.endFreq || o.freq);
      osc.frequency.setValueAtTime(f0, t0);
      if (o.endFreq && o.endFreq !== o.freq) osc.frequency.exponentialRampToValueAtTime(f1, t0 + (o.slide || o.dur));
      const g = ctx.createGain();
      const peak = Math.max(0.0002, o.gain || 0.1);
      const atk = o.attack != null ? o.attack : 0.008;
      const dur = o.dur || 0.2;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let node = osc;
      if (o.filter) {
        const f = ctx.createBiquadFilter(); f.type = o.filter; f.frequency.value = o.fc || 900; f.Q.value = o.q || 0.8;
        osc.connect(f); node = f;
      }
      if (o.vibrato) {
        const lfo = ctx.createOscillator(); lfo.frequency.value = o.vibrato.rate || 12;
        const lg = ctx.createGain(); lg.gain.value = o.vibrato.depth || 12;
        lfo.connect(lg); lg.connect(osc.frequency);
        lfo.start(t0); lfo.stop(t0 + dur + 0.05);
      }
      node.connect(g); g.connect(this.master);
      osc.start(t0); osc.stop(t0 + dur + 0.04);
    }

    _noise(o) {
      if (!this._can() || this.muted) return;
      const ctx = this.ctx, t0 = this._now(o.when || 0);
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q || 0.9;
      const f0 = o.freq || 1000, f1 = o.endFreq || f0;
      f.frequency.setValueAtTime(f0, t0);
      if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + (o.dur || 0.2));
      const g = ctx.createGain();
      const peak = Math.max(0.0002, o.gain || 0.1), atk = o.attack != null ? o.attack : 0.006, dur = o.dur || 0.2;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t0, Math.random() * 1.5); src.stop(t0 + dur + 0.05);
    }

    /* ---------- UI ---------- */
    click() { this._tone({ type: 'triangle', freq: 660, endFreq: 920, dur: 0.09, gain: 0.11, attack: 0.004 }); }
    back() { this._tone({ type: 'triangle', freq: 520, endFreq: 330, dur: 0.11, gain: 0.09, attack: 0.004 }); }
    pop() { this._tone({ type: 'sine', freq: 440, endFreq: 780, dur: 0.08, gain: 0.08 }); }
    start() {
      this._tone({ type: 'triangle', freq: 392, endFreq: 523, dur: 0.1, gain: 0.11 });
      this._tone({ type: 'triangle', freq: 523, endFreq: 784, dur: 0.14, gain: 0.11, when: 0.08 });
    }
    starDing(index) {
      const freqs = [659.25, 783.99, 1046.5];
      const f = freqs[Math.max(0, Math.min(2, index || 0))];
      this._tone({ type: 'triangle', freq: f, dur: 0.34, gain: 0.12, attack: 0.005 });
      this._tone({ type: 'sine', freq: f * 2, dur: 0.24, gain: 0.045, when: 0.015 });
    }
    unlockJingle() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this._tone({ type: 'triangle', freq: f, dur: 0.24, gain: 0.1, when: 0.09 * i });
      });
    }

    /* ---------- gameplay one-shots ---------- */
    bowlDrop() {
      if (this._throttle('bowl', 62)) return;
      const pitch = 520 + Math.random() * 260;
      this._tone({ type: 'sine', freq: pitch, endFreq: pitch * 1.55, dur: 0.07, gain: 0.035, attack: 0.004 });
      this._noise({ freq: 1700 + Math.random() * 500, endFreq: 2400, q: 2.2, dur: 0.065, gain: 0.028 });
    }

    bowlPlop() {
      this._tone({ type: 'sine', freq: 310, endFreq: 640, dur: 0.11, gain: 0.06, attack: 0.005 });
      this._noise({ freq: 1100, endFreq: 600, q: 1.4, dur: 0.12, gain: 0.045 });
    }

    floorSplat() {
      if (this._throttle('splat', 95)) return;
      this._noise({ type: 'lowpass', freq: 620, endFreq: 170, q: 0.6, dur: 0.17, gain: 0.085 });
      this._tone({ type: 'sine', freq: 120, endFreq: 58, dur: 0.12, gain: 0.055 });
    }

    bigSplat() {
      this._noise({ type: 'lowpass', freq: 900, endFreq: 120, q: 0.5, dur: 0.45, gain: 0.2 });
      this._tone({ type: 'sine', freq: 140, endFreq: 45, dur: 0.32, gain: 0.14 });
      this._noise({ freq: 1500, endFreq: 500, q: 1.0, dur: 0.22, gain: 0.06, when: 0.04 });
    }

    bounce(impact, kind) {
      if (this._throttle('bounce', 70)) return;
      const v = Math.min(1, Math.max(0.2, (impact || 300) / 800));
      if (kind === 'mirror' || kind === 'tray') {
        const base = kind === 'mirror' ? 1480 : 1180;
        this._tone({ type: 'sine', freq: base, endFreq: base * 1.02, dur: 0.26, gain: 0.055 + 0.05 * v, attack: 0.003 });
        this._tone({ type: 'triangle', freq: base * 1.5, dur: 0.18, gain: 0.03 + 0.03 * v, attack: 0.003, when: 0.008 });
        this._noise({ freq: 3200, q: 2.4, dur: 0.08, gain: 0.035 });
      } else if (kind === 'sign' || kind === 'mat') {
        this._tone({ type: 'triangle', freq: 170, endFreq: 390, slide: 0.09, dur: 0.22, gain: 0.1, vibrato: { rate: 22, depth: 55 } });
        this._tone({ type: 'sine', freq: 330, endFreq: 190, dur: 0.22, gain: 0.05, when: 0.09 });
      } else if (kind === 'lid') {
        this._tone({ type: 'triangle', freq: 420, endFreq: 250, dur: 0.1, gain: 0.055, filter: 'lowpass', fc: 1400 });
        this._noise({ freq: 900, q: 1.4, dur: 0.06, gain: 0.035 });
      } else if (kind === 'rim') {
        this._tone({ type: 'sine', freq: 720, endFreq: 540, dur: 0.08, gain: 0.04 });
      } else {
        this._tone({ type: 'sine', freq: 150, endFreq: 82, dur: 0.1, gain: 0.075 });
        this._noise({ type: 'lowpass', freq: 520, q: 0.7, dur: 0.08, gain: 0.04 });
      }
    }

    flush() {
      if (!this._can() || this.muted) return;
      const ctx = this.ctx, t0 = this._now(0.05);
      // rushing water sweep
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.15;
      f.frequency.setValueAtTime(1500, t0);
      f.frequency.exponentialRampToValueAtTime(420, t0 + 1.25);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.17, t0 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.1, t0 + 0.75);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.65);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t0); src.stop(t0 + 1.8);
      // low gurgle + swirl
      const osc = ctx.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(165, t0);
      osc.frequency.exponentialRampToValueAtTime(95, t0 + 0.8);
      osc.frequency.exponentialRampToValueAtTime(150, t0 + 1.25);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(0.085, t0 + 0.1);
      og.gain.exponentialRampToValueAtTime(0.05, t0 + 0.95); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.55);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 9.5;
      const lg = ctx.createGain(); lg.gain.value = 26; lfo.connect(lg); lg.connect(osc.frequency);
      osc.connect(og); og.connect(this.master);
      osc.start(t0); lfo.start(t0); osc.stop(t0 + 1.6); lfo.stop(t0 + 1.6);
      // bubbly finish
      for (let i = 0; i < 7; i++) {
        const bt = t0 + 0.9 + i * 0.075 + Math.random() * 0.03;
        this._tone({ type: 'sine', freq: 240 + Math.random() * 220, endFreq: 480 + Math.random() * 320, dur: 0.07, gain: 0.035, when: bt - ctx.currentTime });
      }
    }

    fanfare() {
      if (!this._can() || this.muted) return;
      const notes = [
        [523.25, 0.00, 0.14], [659.25, 0.11, 0.14], [783.99, 0.22, 0.14], [1046.5, 0.33, 0.24],
        [783.99, 0.52, 0.11], [1046.5, 0.62, 0.11], [1318.5, 0.73, 0.42]
      ];
      for (const n of notes) {
        this._tone({ type: 'sawtooth', freq: n[0], dur: n[2] + 0.18, gain: 0.055, when: n[1], filter: 'lowpass', fc: 2400, attack: 0.012 });
        this._tone({ type: 'triangle', freq: n[0], dur: n[2] + 0.14, gain: 0.085, when: n[1], attack: 0.012 });
      }
      // final chord pad
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._tone({ type: 'triangle', freq: f, dur: 0.9, gain: 0.045, when: 0.78 + i * 0.012, attack: 0.02 });
      });
      // sparkle
      for (let i = 0; i < 6; i++) {
        this._tone({ type: 'sine', freq: 1600 + i * 230 + Math.random() * 120, dur: 0.16, gain: 0.025, when: 0.82 + i * 0.07 });
      }
    }

    fail(reason) {
      const base = reason === 'spill' ? 392 : 440;
      [1, 0.84, 0.71, 0.56].forEach((m, i) => {
        this._tone({ type: 'sawtooth', freq: base * m, endFreq: base * m * (i === 3 ? 0.72 : 0.94), dur: 0.3, gain: 0.055, when: i * 0.17, filter: 'lowpass', fc: 1500, attack: 0.01 });
        this._tone({ type: 'triangle', freq: base * m, dur: 0.27, gain: 0.07, when: i * 0.17, attack: 0.01 });
      });
    }
  }

  UP.SoundEngine = SoundEngine;
  UP.sound = new SoundEngine();
})(typeof window !== 'undefined' ? window : globalThis);
