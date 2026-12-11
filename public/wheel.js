import { fallbackMascot, mascotUrl } from './common.js';

const COLORS = ['#f2a9a8', '#b3dbbf', '#fffaf6', '#ec9a9a', '#9fcfae', '#fdf0ec'];
const INK = '#4f4a48';
const TAU = Math.PI * 2;

export class Wheel {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = [];
    this.images = new Map();
    this.rot = 0;
    this.spinning = false;
    this.bulbPhase = 0;
    this.audio = null;
    this.hubImg = new Image();
    this.hubImg.onload = () => this.draw();
    this.hubImg.src = mascotUrl('santa');
    this.resize();
    addEventListener('resize', () => this.resize());
    setInterval(() => {
      if (!this.spinning) { this.bulbPhase ^= 1; this.draw(); }
    }, 600);
  }

  resize() {
    const size = this.canvas.getBoundingClientRect().width || 480;
    const dpr = devicePixelRatio || 1;
    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;
    this.size = size;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  setItems(items) {
    this.items = items;
    for (const it of items) {
      const src = it.photo || fallbackMascot(it.id);
      if (!this.images.has(src)) {
        const img = new Image();
        img.onload = () => this.draw();
        img.src = src;
        this.images.set(src, img);
      }
    }
    this.draw();
  }

  segmentAngle() {
    return TAU / Math.max(1, this.items.length);
  }

  indexAtPointer(rot = this.rot) {
    const a = (((-Math.PI / 2 - rot) % TAU) + TAU) % TAU;
    return Math.floor(a / this.segmentAngle()) % Math.max(1, this.items.length);
  }

  draw() {
    const { ctx, size } = this;
    if (!size) return;
    const cx = size / 2;
    const cy = size / 2;
    const R = size / 2 - 16;
    const n = this.items.length;
    const seg = this.segmentAngle();
    ctx.clearRect(0, 0, size, size);

    // rim
    ctx.beginPath();
    ctx.arc(cx, cy, R + 12, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ee9b9b';
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.rot);

    if (!n) {
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, TAU);
      ctx.fillStyle = '#f7efec';
      ctx.fill();
    }

    for (let i = 0; i < n; i++) {
      const start = i * seg;
      let color = COLORS[i % COLORS.length];
      if (n > 1 && i === n - 1 && (n - 1) % 3 === 0) color = COLORS[(i + 1) % COLORS.length];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, start, start + seg);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      if (n > 1) {
        ctx.strokeStyle = 'rgba(220,190,185,.7)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.save();
      ctx.rotate(start + seg / 2);
      this.drawLabel(this.items[i], R, seg);
      ctx.restore();
    }
    ctx.restore();

    // Christmas lights on the rim
    const bulbs = Math.max(16, Math.min(36, Math.round(size / 18)));
    for (let b = 0; b < bulbs; b++) {
      const a = (b / bulbs) * TAU;
      const on = (b + this.bulbPhase) % 2 === 0;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6), 4, 0, TAU);
      const hue = ['#ee8f90', '#8fcaa0', '#f3d08a'][b % 3];
      ctx.fillStyle = on ? hue : '#f2ebe8';
      ctx.shadowColor = on ? hue : 'transparent';
      ctx.shadowBlur = on ? 10 : 0;
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // hub
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.15, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#a9d6b6';
    ctx.stroke();
    if (this.hubImg.complete && this.hubImg.naturalWidth) {
      const s = R * 0.24;
      ctx.drawImage(this.hubImg, cx - s / 2, cy - s / 2, s, s);
    }

    // pointer at the top
    ctx.beginPath();
    ctx.moveTo(cx, cy - R + 26);
    ctx.lineTo(cx - 18, cy - R - 20);
    ctx.lineTo(cx + 18, cy - R - 20);
    ctx.closePath();
    ctx.fillStyle = '#e88a8c';
    ctx.shadowColor = 'rgba(120,80,70,.3)';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - R - 22, 7, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }

  drawLabel(item, R, seg) {
    const { ctx } = this;
    const n = this.items.length;
    const maxAvatar = n === 1 ? R * 0.5 : 2 * R * 0.72 * Math.sin(seg / 2) * 0.8;
    const ar = Math.max(8, Math.min(n === 1 ? R * 0.16 : R * 0.13, maxAvatar / 2));
    const ax = n === 1 ? 0 : R * 0.86 - ar;
    const ay = n === 1 ? -R * 0.45 : 0;

    ctx.save();
    if (n === 1) ctx.rotate(-seg / 2);
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.translate(ax, ay);
    if (n > 1) ctx.rotate(Math.PI / 2);
    const img = this.images.get(item.photo || fallbackMascot(item.id));
    if (img && img.complete && img.naturalWidth) {
      if (item.photo) {
        ctx.drawImage(img, -ar, -ar, ar * 2, ar * 2);
      } else {
        ctx.fillStyle = '#e4f3e8';
        ctx.fillRect(-ar, -ar, ar * 2, ar * 2);
        ctx.drawImage(img, -ar * 0.85, -ar * 0.85, ar * 1.7, ar * 1.7);
      }
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, TAU);
    ctx.lineWidth = Math.max(2, ar * 0.12);
    ctx.strokeStyle = '#fff';
    ctx.stroke();

    // name
    ctx.fillStyle = INK;
    ctx.textBaseline = 'middle';
    if (n === 1) {
      ctx.textAlign = 'center';
      ctx.font = `900 ${R * 0.12}px Nunito, sans-serif`;
      ctx.fillText(item.name, 0, R * 0.45);
    } else {
      let fontSize = Math.max(10, Math.min(R * 0.1, 2 * R * 0.45 * Math.sin(seg / 2) * 0.9));
      ctx.font = `900 ${fontSize}px Nunito, sans-serif`;
      ctx.textAlign = 'right';
      const maxW = ax - ar - 6 - R * 0.18;
      const width = ctx.measureText(item.name).width;
      if (width > maxW) {
        fontSize = Math.max(10, fontSize * 0.65, (fontSize * maxW) / width);
        ctx.font = `900 ${fontSize}px Nunito, sans-serif`;
      }
      let label = item.name;
      while (label.length > 1 && ctx.measureText(label).width > maxW) label = label.slice(0, -1);
      if (label !== item.name) label = `${label.slice(0, -1)}…`;
      ctx.fillText(label, ax - ar - 6, 0);
    }
    ctx.restore();
  }

  tick() {
    try {
      this.audio ||= new AudioContext();
      const t = this.audio.currentTime;
      const osc = this.audio.createOscillator();
      const gain = this.audio.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 1400 + Math.random() * 300;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain).connect(this.audio.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    } catch { /* sound is optional */ }
  }

  chime() {
    try {
      this.audio ||= new AudioContext();
      [1046, 1318, 1568, 2093].forEach((f, i) => {
        const t = this.audio.currentTime + i * 0.12;
        const osc = this.audio.createOscillator();
        const gain = this.audio.createGain();
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
        osc.connect(gain).connect(this.audio.destination);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    } catch { /* sound is optional */ }
  }

  spinTo(id, duration = 7000) {
    const index = this.items.findIndex((it) => it.id === id);
    if (index < 0) return Promise.resolve();
    const seg = this.segmentAngle();
    const jitter = (Math.random() - 0.5) * seg * 0.7;
    const base = -Math.PI / 2 - (index + 0.5) * seg + jitter;
    const start = this.rot;
    const minEnd = start + TAU * 7;
    const end = base + Math.ceil((minEnd - base) / TAU) * TAU;
    this.spinning = true;
    let lastIdx = this.indexAtPointer();
    let lastBulb = 0;

    return new Promise((resolve) => {
      const t0 = performance.now();
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        this.rot = start + (end - start) * eased;
        if (now - lastBulb > 90) { this.bulbPhase ^= 1; lastBulb = now; }
        const idx = this.indexAtPointer();
        if (idx !== lastIdx) { lastIdx = idx; this.tick(); }
        this.draw();
        if (t < 1) requestAnimationFrame(frame);
        else {
          this.rot %= TAU;
          this.spinning = false;
          this.chime();
          resolve();
        }
      };
      requestAnimationFrame(frame);
    });
  }
}
