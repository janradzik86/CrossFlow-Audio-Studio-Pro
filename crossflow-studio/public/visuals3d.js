/**
 * CrossFlow Audio Studio Pro — 23rd-Century Polish Patriotic 3D Audio-Reactive Visualizer
 * Renders a perspective 3D holographic ribbon + particle field in White, Crimson (#DC143C), and Gold (#D4AF37).
 */
export class Patriotic3DVisualizer {
  constructor(canvas, getFrequencyData) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getFrequencyData = getFrequencyData;
    this.t = 0;
    this.particles = Array.from({ length: 65 }, (_, i) => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 1.4,
      z: Math.random() * 2 + 0.3,
      color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#dc143c' : '#d4af37')
    }));
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.loop();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = Math.max(300, Math.floor(rect.width));
    this.canvas.height = Math.max(140, Math.floor(rect.height));
  }

  loop() {
    this.t += 0.018;
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;
    const freq = this.getFrequencyData ? this.getFrequencyData() : null;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(4, 5, 10, 0.22)';
    ctx.fillRect(0, 0, w, h);

    // 3D Star/Ember Particles
    for (const p of this.particles) {
      p.z -= 0.008;
      if (p.z <= 0.1) p.z = 2.2;
      const sx = w * 0.5 + (p.x / p.z) * w * 0.45;
      const sy = h * 0.48 + (p.y / p.z) * h * 0.45;
      const r = Math.max(0.8, (2.2 - p.z) * 1.5);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, (2.2 - p.z) * 0.6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3D Perspective Audio-Reactive Ribbon (Upper White, Lower Crimson)
    const cols = 48;
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const depth = 1 + r * 0.32;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const nx = (c / cols) * 2 - 1;
        const bin = freq ? freq[Math.floor((c / cols) * (freq.length * 0.6))] / 255 : 0;
        const wave = Math.sin(nx * 4.5 + this.t * 2 + r * 0.7) * 14 + bin * 55;
        const x = w * 0.5 + (nx / depth) * w * 0.55;
        const y = h * 0.54 + ((r - 2) * 16 - wave) / depth;
        if (c === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r < 2 ? 'rgba(255, 255, 255, 0.72)' : (r === 2 ? 'rgba(212, 175, 55, 0.7)' : 'rgba(220, 20, 60, 0.85)');
      ctx.lineWidth = r === 2 ? 2.2 : 1.5;
      ctx.stroke();
    }

    // Subtle Spectrum Bars along bottom
    if (freq) {
      const bars = 40;
      const bw = w / bars;
      for (let i = 0; i < bars; i++) {
        const val = freq[i * 2] / 255;
        const bh = val * h * 0.35;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(220,20,60,0.38)';
        ctx.fillRect(i * bw + 2, h - bh, bw - 4, bh);
      }
    }

    requestAnimationFrame(() => this.loop());
  }
}
