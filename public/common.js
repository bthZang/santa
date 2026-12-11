import { lang, t, onLangChange } from '/i18n.js';

// `faces: 'left'` marks drawings that look sideways, so they get mirrored when walking right.
export const MASCOTS = [
  { id: 'penguin', name: 'Penguin' },
  { id: 'duck', name: 'Duck', faces: 'left' },
  { id: 'otter', name: 'Otter' },
  { id: 'cat', name: 'Cat', faces: 'left' },
  { id: 'clownfish', name: 'Clownfish', faces: 'left', swims: true },
  { id: 'santa', name: 'Santa' },
  { id: 'polarbear', name: 'Polar bear' },
];

export const mascotUrl = (id) => `/img/mascots/${id}.svg`;

onLangChange(() => {
  for (const el of document.querySelectorAll('[data-mascot-line]')) el.textContent = t(`mascot.${el.dataset.mascotLine}`);
});

export function renderMascots(el) {
  el.innerHTML = MASCOTS.map(
    (m) => `<div class="mascot" tabindex="0"><img src="${mascotUrl(m.id)}" alt="${m.name}"><span class="bubble" data-mascot-line="${m.id}">${t(`mascot.${m.id}`)}</span></div>`,
  ).join('');
  el.querySelectorAll('.mascot').forEach((m) =>
    m.addEventListener('click', () => {
      m.classList.add('talk');
      setTimeout(() => m.classList.remove('talk'), 1600);
    }),
  );
}

export function startSnow() {
  const c = document.createElement('canvas');
  c.id = 'snow';
  document.body.prepend(c);
  const ctx = c.getContext('2d');
  let flakes = [];
  const resize = () => {
    c.width = innerWidth;
    c.height = innerHeight;
    const count = Math.min(160, Math.floor(innerWidth / 9));
    flakes = Array.from({ length: count }, () => {
      const crystal = Math.random() < 0.22;
      return {
        x: Math.random() * c.width,
        y: Math.random() * c.height,
        r: crystal ? 5 + Math.random() * 6 : 1 + Math.random() * 3,
        s: 0.4 + Math.random() * 1.2,
        d: Math.random() * Math.PI * 2,
        a: Math.random() * Math.PI,
        crystal,
      };
    });
  };
  resize();
  addEventListener('resize', resize);
  const drawCrystal = (f) => {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.a);
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -f.r);
      ctx.moveTo(0, -f.r * 0.55);
      ctx.lineTo(f.r * 0.28, -f.r * 0.8);
      ctx.moveTo(0, -f.r * 0.55);
      ctx.lineTo(-f.r * 0.28, -f.r * 0.8);
    }
    ctx.stroke();
    ctx.restore();
  };
  const tick = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(120,150,130,.55)';
    ctx.shadowBlur = 4;
    for (const f of flakes) {
      f.y += f.s;
      f.d += 0.01;
      f.a += 0.004;
      f.x += Math.sin(f.d) * 0.5;
      if (f.y > c.height + 12) { f.y = -12; f.x = Math.random() * c.width; }
      if (f.crystal) {
        drawCrystal(f);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  };
  tick();
  hangLights();
  startWanderers();
}

function startWanderers() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'wanderers';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  const critters = MASCOTS.map((m) => {
    const el = document.createElement('div');
    el.className = `wanderer${m.swims ? ' swim' : ''}`;
    const size = m.swims ? 56 : Math.round(58 + Math.random() * 14);
    el.style.width = el.style.height = `${size}px`;
    el.innerHTML = `<span class="flip"><img src="${mascotUrl(m.id)}" alt=""></span><span class="say" data-mascot-line="${m.id}">${t(`mascot.${m.id}`)}</span>`;
    layer.append(el);
    return {
      m, el, size,
      flip: el.querySelector('.flip'),
      x: Math.random() * Math.max(0, innerWidth - size),
      lane: m.swims ? 90 + Math.random() * 60 : 6 + Math.random() * 26,
      target: null,
      speed: 0,
      dir: Math.random() < 0.5 ? -1 : 1,
      pauseUntil: performance.now() + Math.random() * 2500,
      phase: Math.random() * 10,
    };
  });

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    for (const c of critters) {
      const maxX = Math.max(0, innerWidth - c.size);
      if (c.target === null) {
        if (now >= c.pauseUntil) {
          c.target = Math.random() * maxX;
          c.speed = (c.m.swims ? 45 : 35) + Math.random() * 55;
          if (Math.random() < 0.2) c.speed *= 2.4;
        }
      } else {
        const d = c.target - c.x;
        if (d) c.dir = Math.sign(d);
        const step = c.speed * dt;
        if (Math.abs(d) <= step) {
          c.x = c.target;
          c.target = null;
          c.pauseUntil = now + 700 + Math.random() * 3200;
          if (Math.random() < 0.3) {
            c.el.classList.add('talking');
            setTimeout(() => c.el.classList.remove('talking'), 1800);
          }
        } else {
          c.x += step * c.dir;
        }
      }
      c.x = Math.min(Math.max(0, c.x), maxX);
      c.phase += dt;

      const moving = c.target !== null;
      c.el.classList.toggle('moving', moving);
      c.el.classList.toggle('fast', moving && c.speed > 110);
      const y = c.m.swims ? c.lane + Math.sin(c.phase * 1.6) * 18 : c.lane;
      c.el.style.transform = `translate(${c.x}px, ${-y}px)`;
      c.flip.style.transform = c.m.faces === 'left' && c.dir > 0 ? 'scaleX(-1)' : '';
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function hangLights() {
  const bar = document.createElement('div');
  bar.className = 'lights';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const fill = () => {
    const n = Math.ceil(innerWidth / 64) + 1;
    if (bar.childElementCount === n) return;
    bar.replaceChildren(
      ...Array.from({ length: n }, (_, i) => {
        const s = document.createElement('span');
        s.className = `bulb b${i % 4}`;
        s.style.animationDelay = `${(i % 5) * 0.35}s`;
        return s;
      }),
    );
  };
  fill();
  addEventListener('resize', fill);
}

export function confetti(duration = 3500) {
  const c = document.createElement('canvas');
  c.id = 'confetti';
  c.width = innerWidth;
  c.height = innerHeight;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const colors = ['#ee9b9b', '#a9d6b6', '#ffffff', '#f3d79a', '#d47c7e', '#7fb893'];
  const bits = Array.from({ length: 220 }, () => ({
    x: c.width / 2,
    y: c.height / 2.4,
    vx: (Math.random() - 0.5) * 18,
    vy: -Math.random() * 16 - 4,
    w: 6 + Math.random() * 8,
    h: 4 + Math.random() * 6,
    a: Math.random() * Math.PI,
    va: (Math.random() - 0.5) * 0.4,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const start = performance.now();
  const tick = (now) => {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const b of bits) {
      b.vy += 0.35;
      b.vx *= 0.99;
      b.x += b.vx;
      b.y += b.vy;
      b.a += b.va;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.a);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    }
    if (now - start < duration) requestAnimationFrame(tick);
    else c.remove();
  };
  requestAnimationFrame(tick);
}

let toastTimer;
export function toast(msg, isError = false) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.toggle('err', isError);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3800);
}

export async function api(url, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(url, {
    method,
    headers: { 'x-lang': lang, ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function resizePhoto(file, size = 320) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const s = Math.min(img.width, img.height);
    const c = document.createElement('canvas');
    c.width = c.height = size;
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    return c.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function fallbackMascot(id = '') {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return mascotUrl(MASCOTS[h % MASCOTS.length].id);
}

export function avatarEl(person, cls = '') {
  const img = document.createElement('img');
  img.className = `avatar ${cls}`;
  img.alt = person?.name || '';
  if (person?.photo) {
    img.src = person.photo;
  } else {
    img.src = fallbackMascot(person?.id);
    img.classList.add('is-mascot');
  }
  return img;
}
