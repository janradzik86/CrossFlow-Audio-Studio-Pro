/**
 * CrossFlow Audio Studio Pro — Real-Time Web Audio API 32-bit Float Engine
 * - 10-Band Parametric EQ (31Hz to 16kHz)
 * - Master Dynamics Compressor & Limiter
 * - Parallel Spatial Reverb / Echo / Delay Mixer
 * - Real-time FFT AnalyserNode
 */
export const EQ_FREQS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

export class CrossFlowAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.eqFilters = [];
    this.delayNode = null;
    this.delayFeedback = null;
    this.delayWet = null;
    this.currentSource = null;
    this.currentBuffer = null;
    this.isPlaying = false;
    this.freqData = new Uint8Array(128);
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.inputNode = this.ctx.createGain();
    this.eqFilters = EQ_FREQS.map((freq, idx) => {
      const f = this.ctx.createBiquadFilter();
      f.type = idx === 0 ? 'lowshelf' : (idx === EQ_FREQS.length - 1 ? 'highshelf' : 'peaking');
      f.frequency.value = freq;
      f.Q.value = 1.1;
      f.gain.value = 0;
      return f;
    });

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.005;
    this.compressor.release.value = 0.15;

    this.delayNode = this.ctx.createDelay(2.0);
    this.delayNode.delayTime.value = 0.22;
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.25;
    this.delayWet = this.ctx.createGain();
    this.delayWet.gain.value = 0.0;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.9;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    // Chain: input -> EQ[0..9] -> compressor -> masterGain -> analyser -> destination
    let prev = this.inputNode;
    for (const f of this.eqFilters) {
      prev.connect(f);
      prev = f;
    }
    prev.connect(this.compressor);
    this.compressor.connect(this.masterGain);

    // Parallel Spatial Send
    this.compressor.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delayWet);
    this.delayWet.connect(this.masterGain);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  setEqBand(index, gainDb) {
    this.init();
    if (this.eqFilters[index]) {
      this.eqFilters[index].gain.setTargetAtTime(Number(gainDb), this.ctx.currentTime, 0.02);
    }
  }

  applyEqBands(bands) {
    this.init();
    bands.forEach((db, i) => this.setEqBand(i, db));
  }

  updateSpatialMix(activeSpaces) {
    this.init();
    if (!activeSpaces || activeSpaces.length === 0) {
      this.delayWet.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      return;
    }
    const avgDelay = activeSpaces.reduce((s, sp) => s + (sp.preDelayMs || 30), 0) / activeSpaces.length / 1000;
    const avgWet = Math.min(0.85, activeSpaces.reduce((s, sp) => s + (sp.wetMix || 0.25), 0) / Math.sqrt(activeSpaces.length));
    const avgFb = Math.min(0.75, activeSpaces.reduce((s, sp) => s + Math.max(0.18, sp.feedback || sp.decaySec * 0.08), 0) / activeSpaces.length);

    this.delayNode.delayTime.setTargetAtTime(Math.max(0.01, Math.min(1.5, avgDelay)), this.ctx.currentTime, 0.05);
    this.delayFeedback.gain.setTargetAtTime(avgFb, this.ctx.currentTime, 0.05);
    this.delayWet.gain.setTargetAtTime(avgWet, this.ctx.currentTime, 0.05);
  }

  async playUrl(url) {
    this.init();
    this.stop();
    const res = await fetch(url);
    const arr = await res.arrayBuffer();
    this.currentBuffer = await this.ctx.decodeAudioData(arr);
    this.startPlayback();
  }

  startPlayback() {
    if (!this.currentBuffer) return;
    this.init();
    this.stop();
    const src = this.ctx.createBufferSource();
    src.buffer = this.currentBuffer;
    src.loop = true;
    src.connect(this.inputNode);
    src.start(0);
    this.currentSource = src;
    this.isPlaying = true;
  }

  stop() {
    if (this.currentSource) {
      try { this.currentSource.stop(); } catch (_) {}
      this.currentSource = null;
    }
    this.isPlaying = false;
  }

  getFrequencyData() {
    if (!this.analyser) return null;
    this.analyser.getByteFrequencyData(this.freqData);
    return this.freqData;
  }
}
