/* Poppy's friends: a small family of cute, organic shapes that live on the desktop with her.
   Each has its own fixed colour (they ignore the colour wheel), walks and hops between windows, the dock and icons,
   gathers around Poppy, gets excited about case studies and squishes when you poke it. Purely visual, nothing is sent anywhere. */

(function () {
  if (document.querySelector('.nf-page') || document.querySelector('.pf-friend')) return;
  const $ = (s, r = document) => r.querySelector(s);
  const phone = () => window.matchMedia('(max-width: 760px)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const snd = (n, ...a) => { try { if (window.Sound && Sound[n]) Sound[n](...a); } catch (e) {} };
  const W = () => window.Poppy && window.Poppy.world;

  const FAMILY = [
    { id: 'mochi', name: 'Mochi', c1: '#B6F5CF', c2: '#46C98A', pitch: 0.9, scale: 0.78, eyeY: 46,
      d: 'M50 8 C78 6 96 30 92 56 C88 82 68 94 46 92 C22 90 6 74 9 50 C12 26 28 10 50 8Z' },
    { id: 'pip', name: 'Pip', c1: '#FFD9A0', c2: '#FF9A3C', pitch: 1.25, scale: 0.7, eyeY: 62,
      d: 'M50 10 C58 10 64 16 70 26 L90 66 C96 78 90 90 76 90 L24 90 C10 90 4 78 10 66 L30 26 C36 16 42 10 50 10Z' },
    { id: 'dew', name: 'Dew', c1: '#DCCBFF', c2: '#9167F0', pitch: 1.05, scale: 0.74, eyeY: 62,
      d: 'M50 6 C58 24 86 44 86 64 C86 82 70 94 50 94 C30 94 14 82 14 64 C14 44 42 24 50 6Z' },
    { id: 'nimbus', name: 'Nimbus', c1: '#FFF2A8', c2: '#F6C83B', pitch: 1.4, scale: 0.8, eyeY: 58,
      d: 'M26 82 C8 82 4 58 24 54 C22 34 46 26 56 40 C68 28 92 40 84 60 C98 64 94 84 76 82Z' },
  ];
  const BUBBLES = ['💙', '!', '♪', '✨', '☺'];
  const FEET = 3;

  const layer = document.createElement('div');
  layer.className = 'pf-layer';
  document.body.appendChild(layer);

  const friends = [];
  function build(def) {
    const el = document.createElement('div');
    el.className = 'pf-friend';
    el.dataset.friend = def.id;
    const g = `pfg-${def.id}`;
    el.innerHTML = `<span class="pf-bub"></span><button class="pf-btn" data-silent aria-label="${def.name}, one of Poppy's friends"><span class="pf-body">
      <svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${g}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="${def.c1}"/><stop offset="1" stop-color="${def.c2}"/></radialGradient></defs>
      <path d="${def.d}" fill="url(#${g})"/>
      <g class="pf-face" style="transform:translate(calc(var(--lx,0)*3px),calc(var(--ly,0)*2px))">
        <rect class="pf-eye" x="33" y="${def.eyeY - 7}" width="9" height="15" rx="4.5" fill="#fff"/>
        <rect class="pf-eye" x="58" y="${def.eyeY - 7}" width="9" height="15" rx="4.5" fill="#fff"/>
        <path class="pf-smile" d="M43 ${def.eyeY + 14} Q50 ${def.eyeY + 20} 57 ${def.eyeY + 14}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="27" cy="${def.eyeY + 10}" rx="5" ry="3" fill="#fff" opacity=".28"/><ellipse cx="73" cy="${def.eyeY + 10}" rx="5" ry="3" fill="#fff" opacity=".28"/>
      </g></svg></span></button>`;
    layer.appendChild(el);
    const f = {
      def, el, btn: el.querySelector('.pf-btn'), body: el.querySelector('.pf-body'), bub: el.querySelector('.pf-bub'),
      x: 0, y: -200, stand: null, offX: 0, walkTo: null, speed: 0, busy: false, tween: null, hover: false, vx: 0, ready: false, size: 0,
    };
    f.btn.addEventListener('pointerenter', () => { f.hover = true; });
    f.btn.addEventListener('pointerleave', () => { f.hover = false; });
    f.btn.addEventListener('click', () => poke(f));
    friends.push(f);
    return f;
  }
  const sizeOf = (f) => Math.round((phone() ? 40 : 52) * f.def.scale * 1.15);

  function bubble(f, t, ms = 1300) {
    f.bub.textContent = t; f.el.classList.add('is-talking');
    clearTimeout(f.bt); f.bt = setTimeout(() => f.el.classList.remove('is-talking'), ms);
  }
  function happy(f, ms = 1400) {
    f.el.classList.add('is-happy'); clearTimeout(f.ht); f.ht = setTimeout(() => f.el.classList.remove('is-happy'), ms);
  }
  function squash(f, k = 1) {
    if (reduced) return;
    f.body.animate([{ transform: 'scale(1,1)' }, { transform: `scale(${1 + 0.18 * k},${1 - 0.2 * k})`, offset: 0.3 }, { transform: `scale(${1 - 0.05 * k},${1 + 0.07 * k})`, offset: 0.65 }, { transform: 'scale(1,1)' }], { duration: 320, easing: 'ease-out' });
  }
  function poke(f) {
    happy(f, 1500); squash(f, 1.4); bubble(f, rand(BUBBLES), 1100);
    snd('poppyBlip', f.def.pitch * 1.5); setTimeout(() => snd('poppyBlip', f.def.pitch * 2), 70);
    if (!reduced && f.stand && !f.tween) hopInPlace(f);
  }

  /* ---------- movement ---------- */
  const surfaceList = () => {
    const w = W(); if (!w) return [];
    return w.surfaces().filter((s) => s.kind !== 'dockin');
  };
  const rectOf = (st) => { const w = W(); return w ? w.rect(st) : null; };

  function place(f) {
    const r = rectOf(f.stand); if (!r) return false;
    f.x = r.left + f.offX; f.y = r.top - f.size + FEET;
    return true;
  }
  function render(f) {
    f.el.style.transform = `translate3d(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px, 0)`;
  }

  // hop along an arc to a spot on a surface
  function hopTo(f, surf, landC) {
    return new Promise((res) => {
      const st = { el: surf.el, kind: surf.kind };
      const r0 = rectOf(st); if (!r0) return res(false);
      const half = f.size / 2;
      const fx = clamp(landC, r0.left + half, r0.right - half) - r0.left;
      f.tween = { st, fx, t: 0, x0: f.x, y0: f.y, res, dur: 0, arc: 0 };
      const tx = r0.left + fx - half, ty = r0.top - f.size + FEET;
      const dist = Math.hypot(tx - f.x, ty - f.y);
      f.tween.dur = clamp(dist / 700, 0.5, 1.1);
      f.tween.arc = clamp(60 + dist * 0.15, 60, 150);
      f.stand = null; snd('poppyBlip', f.def.pitch * 1.1);
    });
  }
  function hopInPlace(f) {
    const st = f.stand, r = rectOf(st); if (!r) return;
    f.tween = { st, fx: f.x + f.size / 2 - r.left, t: 0, x0: f.x, y0: f.y, res: () => {}, dur: 0.45, arc: 34 };
    f.stand = null;
  }
  function stepTween(f, dt) {
    const t = f.tween, r = rectOf(t.st);
    if (!r) { f.tween = null; t.res(false); f.stand = null; return; }
    t.t = Math.min(1, t.t + dt / t.dur);
    const e = t.t < 0.5 ? 2 * t.t * t.t : 1 - Math.pow(-2 * t.t + 2, 2) / 2;
    const tx = r.left + t.fx - f.size / 2, ty = r.top - f.size + FEET;
    f.x = t.x0 + (tx - t.x0) * t.t;
    f.y = t.y0 + (ty - t.y0) * e - Math.sin(Math.PI * t.t) * t.arc;
    if (t.t >= 1) {
      f.stand = t.st; f.offX = tx - r.left; f.x = tx; f.y = ty; f.tween = null;
      squash(f); snd('poppyLand');
      t.res(true);
    }
  }

  let last = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts;
    const w = W(); if (!w) return;
    const P = w.poppy();
    const show = P.started && !P.away && !document.hidden;
    layer.classList.toggle('is-off', !show);
    if (!show) return;
    const cur = w.cursor();
    for (const f of friends) {
      if (!f.ready) continue;
      if (f.tween) stepTween(f, dt);
      else if (f.stand) {
        const r = rectOf(f.stand);
        if (!r) { f.stand = null; fall(f); }
        else {
          if (f.walkTo != null && !f.hover) {
            const d = f.walkTo - (f.x + f.size / 2), sx = Math.sign(d) * Math.min(Math.abs(d), f.speed * dt);
            f.offX += sx; f.vx = sx / dt;
            if (Math.abs(d) < 2) { f.walkTo = null; f.vx = 0; if (f.walkRes) { const q = f.walkRes; f.walkRes = null; q(true); } }
          } else f.vx = 0;
          f.x = r.left + f.offX; f.y = r.top - f.size + FEET;
          const c = f.x + f.size / 2;
          if (c < r.left - 8 || c > r.right + 8) { f.stand = null; fall(f); }
        }
      }
      f.el.classList.toggle('is-walking', !!f.stand && Math.abs(f.vx) > 8);
      f.el.style.setProperty('--lx', clamp(((f.vx ? Math.sign(f.vx) * 400 : (cur.has ? cur.x - (f.x + f.size / 2) : 0))) / 300, -1, 1).toFixed(2));
      f.el.style.setProperty('--ly', cur.has ? clamp((cur.y - f.y) / 300, -1, 1).toFixed(2) : 0);
      render(f);
    }
  }
  function fall(f) {                                // her platform vanished: drop onto the nearest one
    const list = surfaceList(); if (!list.length) return;
    const under = list.filter((s) => f.x + f.size / 2 > s.left && f.x + f.size / 2 < s.right && s.top > f.y).sort((a, b) => a.top - b.top)[0];
    const to = under || list[list.length - 1];
    hopTo(f, to, f.x + f.size / 2);
  }
  function walk(f, c, speed = 60, timeout = 5000) {
    const r = rectOf(f.stand); if (!r || reduced) return Promise.resolve(false);
    const half = f.size / 2;
    return new Promise((res) => {
      f.walkTo = clamp(c, r.left + half, r.right - half); f.speed = speed; f.walkRes = res;
      setTimeout(() => { if (f.walkRes === res) { f.walkTo = null; f.walkRes = null; res(false); } }, timeout);
    });
  }

  /* ---------- what they get up to ---------- */
  async function director(f, i) {
    await wait(1500 + i * 900);
    for (;;) {
      await wait(1100 + Math.random() * 2600);
      const w = W(); if (!w || f.tween || !f.stand || f.hover || document.hidden) continue;
      const P = w.poppy(); if (!P.started || P.away) continue;
      if (reduced) continue;
      const list = surfaceList();
      const r = Math.random();
      try {
        if (w.caseOpen() && r < 0.55) {
          const cw = w.caseWin(), s = list.find((q) => q.el === cw);
          if (s) {
            if (!w.same(f.stand, s)) await hopTo(f, s, s.left + 40 + Math.random() * (s.right - s.left - 80));
            happy(f, 2000); for (let k = 0; k < 2; k++) { hopInPlace(f); await wait(500); } continue;
          }
        }
        if (r < 0.34) {
          const rr = rectOf(f.stand); if (!rr) continue;
          await walk(f, rr.left + f.size / 2 + Math.random() * (rr.right - rr.left - f.size), 38 + Math.random() * 30);
        } else if (r < 0.58 && P.stand && P.grounded) {                       // gather round Poppy
          const ps = list.find((q) => w.same(q, P.stand));
          if (ps) {
            const side = Math.random() < 0.5 ? -1 : 1;
            if (!w.same(f.stand, ps)) await hopTo(f, ps, P.x + side * (50 + Math.random() * 50));
            else await walk(f, P.x + side * (50 + Math.random() * 40), 70);
            happy(f, 1200); bubble(f, rand(BUBBLES));
          }
        } else if (r < 0.80) {
          const others = list.filter((q) => !w.same(q, f.stand) && q.kind !== 'floor');
          if (others.length) { const s = rand(others); await hopTo(f, s, s.left + f.size + Math.random() * Math.max(1, s.right - s.left - f.size * 2)); }
        } else if (r < 0.9) {
          happy(f, 1800);
          for (let k = 0; k < 4; k++) { f.body.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${k % 2 ? 10 : -10}deg) translateY(-6px)` }, { transform: 'rotate(0)' }], { duration: 280, easing: 'ease-in-out' }); snd('poppyBlip', f.def.pitch * (1 + k * 0.12)); await wait(280); }
        } else { bubble(f, rand(BUBBLES), 1200); hopInPlace(f); }
      } catch (e) {}
      f.walkTo = null;
    }
  }

  function start() {
    const w = W(); if (!w) return setTimeout(start, 600);
    const P = w.poppy(); if (!P.started) return setTimeout(start, 600);
    const crew = phone() ? FAMILY.slice(0, 2) : FAMILY;
    crew.forEach((def, i) => {
      const f = build(def);
      f.size = sizeOf(f); f.el.style.setProperty('--sz', f.size + 'px');
      setTimeout(() => {
        const list = surfaceList();
        f.x = Math.random() * (innerWidth - 120) + 40; f.y = -f.size - 20; f.ready = true;
        const target = list.find((q) => q.kind === 'dock') || list[list.length - 1];
        if (target) hopTo(f, target, f.x + f.size / 2);
        director(f, i);
      }, 1200 + i * 700);
    });
    requestAnimationFrame(loop);
    window.addEventListener('resize', () => friends.forEach((f) => { f.size = sizeOf(f); f.el.style.setProperty('--sz', f.size + 'px'); }));
  }
  start();
})();
