/* Poppy: the portfolio mascot.
   A small blue creature (same colour as the wallpaper, it follows the colour wheel too) who follows your cursor,
   watches what you open and comments on it, suggests things to try, blinks, winks, has moods and gets annoyed
   when you poke her. Everything happens in the visitor's browser: nothing is recorded or sent anywhere. */

(function () {
  if (document.querySelector('.nf-page') || document.querySelector('.poppy')) return;

  const $ = (s, r = document) => r.querySelector(s);
  const phone = () => window.matchMedia('(max-width: 760px)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const SIZE = () => (phone() ? 58 : 76);
  const snd = (name, ...a) => { try { if (window.Sound && Sound[name]) Sound[name](...a); } catch (e) {} };

  /* ---------- DOM ---------- */
  const root = document.createElement('div');
  root.className = 'poppy is-away';
  root.dataset.emotion = 'neutral';
  root.innerHTML = `
    <div class="poppy-bubble" aria-hidden="true"></div>
    <div class="poppy-z" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></div>
    <button class="poppy-btn" type="button" data-silent aria-label="Poppy, the mascot. Click to talk to her">
      <div class="poppy-lean"><div class="poppy-body">
        <div class="poppy-3d">
          <svg viewBox="-20 -20 394 394" class="poppy-svg p3-l" aria-hidden="true" style="transform:translateZ(-30px) scale(.62)"><circle cx="177" cy="177" r="177" fill="#2752b0"/></svg>
          <svg viewBox="-20 -20 394 394" class="poppy-svg p3-l" aria-hidden="true" style="transform:translateZ(-22px) scale(.82)"><circle cx="177" cy="177" r="177" fill="#2f60c4"/></svg>
          <svg viewBox="-20 -20 394 394" class="poppy-svg p3-l" aria-hidden="true" style="transform:translateZ(-14px) scale(.93)"><circle cx="177" cy="177" r="177" fill="#3569d0"/></svg>
          <svg viewBox="-20 -20 394 394" class="poppy-svg p3-l" aria-hidden="true" style="transform:translateZ(-7px) scale(.98)"><circle cx="177" cy="177" r="177" fill="#3a74dc"/></svg>
          <svg viewBox="-20 -20 394 394" class="poppy-svg p3-l" aria-hidden="true">
            <defs>
              <linearGradient id="pGrad" x1="177" y1="354" x2="177" y2="30" gradientUnits="userSpaceOnUse">
                <stop stop-color="#9CC4FF"/><stop offset="1" stop-color="#3A78E0"/>
              </linearGradient>
              <radialGradient id="pDepth" cx="30%" cy="20%" r="85%">
                <stop stop-color="white" stop-opacity=".45"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#0a2a73" stop-opacity=".22"/>
              </radialGradient>
            </defs>
            <circle cx="177" cy="177" r="177" fill="url(#pGrad)"/>
            <circle cx="177" cy="177" r="177" fill="url(#pDepth)"/>
          </svg>
          <svg viewBox="-20 -20 394 394" class="poppy-svg p3-l" aria-hidden="true" style="transform:translateZ(8px) scale(.95)"><circle cx="177" cy="177" r="177" fill="url(#pGrad)"/><circle cx="177" cy="177" r="177" fill="url(#pDepth)"/></svg>
          <svg viewBox="-20 -20 394 394" class="poppy-svg p3-l p3-face" aria-hidden="true" style="transform:translateZ(22px) scale(.92)">
            <g class="p-cheeks"><ellipse cx="96" cy="196" rx="24" ry="14" fill="#fff" opacity=".28"/><ellipse cx="258" cy="196" rx="24" ry="14" fill="#fff" opacity=".28"/></g>
            <g class="p-look">
              <g class="p-eyes">
                <rect class="p-eye p-eye-l" x="123" y="105" width="36" height="72" rx="18" fill="#fff"/>
                <rect class="p-eye p-eye-r" x="195" y="105" width="36" height="72" rx="18" fill="#fff"/>
              </g>
              <g class="p-happy"><path d="M117 158 Q141 118 165 158" /><path d="M189 158 Q213 118 237 158" /></g>
              <g class="p-hearts" fill="#fff">
                <path transform="translate(141 138) scale(.95)" d="M0 -6 C-10 -30 -42 -16 -28 10 C-22 22 -8 30 0 40 C8 30 22 22 28 10 C42 -16 10 -30 0 -6Z"/>
                <path transform="translate(213 138) scale(.95)" d="M0 -6 C-10 -30 -42 -16 -28 10 C-22 22 -8 30 0 40 C8 30 22 22 28 10 C42 -16 10 -30 0 -6Z"/>
              </g>
              <g class="p-brows-mad"><path d="M112 98 L164 120"/><path d="M242 98 L190 120"/></g>
              <g class="p-brows-sad"><path d="M112 124 L162 104"/><path d="M242 124 L192 104"/></g>
            </g>
            <circle class="p-mouth-o" cx="177" cy="236" r="15"/>
            <path class="p-mouth-flat" d="M155 244 L199 244"/>
          </svg>
        </div>
      </div></div>
      <span class="poppy-steam" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>`;
  document.body.appendChild(root);
  const bubble = $('.poppy-bubble', root);
  const btn = $('.poppy-btn', root);
  const lean = $('.poppy-lean', root);
  const lookG = $('.p-look', root);
  const eyes = [$('.p-eye-l', root), $('.p-eye-r', root)];

  /* ---------- state ---------- */
  let vw = innerWidth, vh = innerHeight;
  const pos = { x: 0, y: 0 };
  const cursor = { x: vw / 2, y: vh / 2, has: false, lastMove: 0 };
  let lookOverride = null;    // {x,y} while she stares at something she is pointing out
  let raf = 0;
  let sleeping = false;
  let away = false;
  let started = false;
  let lastActivity = Date.now();
  let lastSpoke = 0;
  let speaking = false;
  let curPriority = 0;
  let token = 0;
  let feelT = 0;
  let clicks = 0, calmT = 0;
  let tipsGiven = 0, lastTip = 0;
  let lastQuip = 0;
  let hovering = false;
  let dragging = false, dragPd = null, dragT = { x: 0, y: 0 }, suppressClick = false;
  let hold = null;            // floating at a spot (the circle round selected text)
  let busy = false;           // the director is in the middle of something
  const seen = new Set();
  const cool = {};
  const body = $('.poppy-body', root);

  const center = () => ({ x: pos.x + SIZE() / 2, y: pos.y + SIZE() / 2 });

  function render() {
    root.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
    placeBubble();
  }

  /* ---------- world: she walks and bounces on the dock, open windows, widgets and icons ---------- */
  const G = 2000;
  const FEET = 3;                 // the body is a circle: sink the feet a hair into the surface
  let surfaces = [];
  let surfT = 0;
  let grounded = false;
  let stand = null;               // { el, kind } of the surface she is on (el null = the floor)
  let lastStand = null;
  let offX = 0;                   // her x relative to the surface, so she rides moving windows
  let vx = 0, vy = 0;
  let walkTarget = null, walkSpeed = 0, walkRes = null, landRes = null;

  const feetY = () => pos.y + SIZE() - FEET;
  const midX = () => pos.x + SIZE() / 2;

  // a window parked near the menu bar has no room above it: she stands a little inside it instead
  const effTop = (kind, top) => (kind === 'window' ? Math.max(top, 30 + SIZE() - FEET) : top);

  function collect() {
    const list = [];
    const add = (el, kind, minW) => {
      if (!visible(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width < minW || r.top < 36 || r.top > vh - 24 || r.right < 8 || r.left > vw - 8) return;
      list.push({ el, kind, left: r.left, right: r.right, top: effTop(kind, r.top) });
    };
    document.querySelectorAll('.os-window.is-visible').forEach((w) => add(w, 'window', 120));
    ['.dock', '.ios-dock'].forEach((s) => {
      const e = $(s); if (!e) return;
      add(e, 'dock', 120);
      if (visible(e)) { const r = e.getBoundingClientRect(); if (r.width > 140) list.push({ el: e, kind: 'dockin', left: r.left + 14, right: r.right - 14, top: r.bottom - 10 }); }
    });
    // headings and titles inside open windows: she sometimes stands on the text itself
    document.querySelectorAll('.os-window.is-visible').forEach((w) => {
      const wr = w.getBoundingClientRect();
      w.querySelectorAll('h1, h2, .case-title').forEach((t) => {
        if (!visible(t)) return;
        const r = t.getBoundingClientRect();
        if (r.width < 70 || r.top < 30 + SIZE() || r.bottom > Math.min(vh - 120, wr.bottom) || r.left < wr.left || r.right > wr.right) return;
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (!top || top.closest('.os-window') !== w) return;
        list.push({ el: t, kind: 'text', left: r.left, right: r.right, top: r.top + 2 });
      });
    });
    document.querySelectorAll('.widget').forEach((w) => add(w, 'widget', 120));
    document.querySelectorAll('.desktop-icon, .ios-shell [data-open]').forEach((e) => add(e, 'icon', 40));
    list.push({ el: null, kind: 'floor', left: -50, right: vw + 50, top: vh - 6 });
    return list;
  }
  function rectOf(s) {
    if (!s) return null;
    if (!s.el) return { left: -50, right: vw + 50, top: vh - 6 };
    if (s.kind === 'dockin') { if (!s.el.isConnected) return null; const d = s.el.getBoundingClientRect(); return d.width ? { left: d.left + 14, right: d.right - 14, top: d.bottom - 10 } : null; }
    if (s.kind === 'text') { if (!s.el.isConnected) return null; const t = s.el.getBoundingClientRect(); return t.width ? { left: t.left, right: t.right, top: t.top + 2 } : null; }
    if (!s.el.isConnected || (s.kind === 'window' && !s.el.classList.contains('is-visible'))) return null;
    const r = s.el.getBoundingClientRect();
    if (r.width === 0) return null;
    return { left: r.left, right: r.right, top: effTop(s.kind, r.top) };
  }
  const sameSurf = (a, b) => !!a && !!b && a.el === b.el && a.kind === b.kind;

  function land(p) {
    grounded = true; stand = { el: p.el, kind: p.kind }; lastStand = stand;
    const r = rectOf(stand);
    offX = pos.x - r.left; pos.y = r.top - SIZE() + FEET;
    vx = 0; vy = 0;
    if (!reduced) body.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.16,.82)', offset: 0.3 }, { transform: 'scale(.96,1.06)', offset: 0.65 }, { transform: 'scale(1,1)' }], { duration: 330, easing: 'ease-out' });
    snd(p.kind === 'window' ? 'poppyBoing' : 'poppyLand');
    if (landRes) { const f = landRes; landRes = null; f(stand); }
  }

  /* flying: when she falls she floats and glides to the top window */
  let flying = false, flyS = null, flyCool = 0, flapT = 0;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function topSurface() {
    const ws = surfaces.filter((q) => q.kind === 'window');
    if (!ws.length) return surfaces.find((q) => q.kind === 'dock') || surfaces[surfaces.length - 1];
    const z = (q) => (q.el.classList.contains('is-focused') ? 1e6 : 0) + (parseInt(getComputedStyle(q.el).zIndex, 10) || 0);
    return ws.sort((a, b) => z(b) - z(a))[0];
  }
  function fly(q, x) {
    return new Promise((res) => {
      const S = SIZE();
      const fx = clamp(x, q.left + S * 0.35, q.right - S * 0.35) - q.left;
      const st = { el: q.el, kind: q.kind };
      const r = rectOf(st); if (!r) return res(false);
      const tx = r.left + fx - S / 2, ty = r.top - S + FEET;
      const dist = Math.hypot(tx - pos.x, ty - pos.y);
      flyS = { st, fx, t: 0, x0: pos.x, y0: pos.y, dur: clamp(dist / 380, 0.9, 2), res, arc: Math.min(110, dist * 0.22) };
      flying = true; grounded = false; stand = null; vx = 0; vy = 0; walkTarget = null; flapT = 0;
      feel('happy', 2200); snd('poppyJump'); setTimeout(() => snd('poppyHappy'), 150);
    });
  }
  function flyStep(dt) {
    const S = SIZE(), f = flyS;
    const r = rectOf(f.st);
    if (!r) { flying = false; flyS = null; vy = 0; f && f.res(false); return; }
    f.t = Math.min(1, f.t + dt / f.dur);
    const e = ease(f.t);
    const tx = r.left + f.fx - S / 2, ty = r.top - S + FEET;
    const nx = f.x0 + (tx - f.x0) * e;
    const ny = f.y0 + (ty - f.y0) * e - Math.sin(Math.PI * e) * f.arc + Math.sin(f.t * 14) * 4 * (1 - f.t);
    vx = (nx - pos.x) / Math.max(dt, 0.001);
    pos.x = nx; pos.y = Math.max(ny, 34);
    flapT += dt; if (flapT > 0.2) { flapT = 0; snd('poppyBlip', 1.6); }
    if (f.t >= 1) {
      flying = false; flyS = null;
      land({ el: f.st.el, kind: f.st.kind });
      f.res(true);
    }
  }
  function autoFly() {
    flyCool = Date.now();
    const q = topSurface(); if (!q) return;
    const S = SIZE();
    fly(q, q.left + S + Math.random() * Math.max(10, q.right - q.left - S * 2));
  }

  function poseUpdate() {
    root.classList.toggle('flying', flying || !!hold);
    root.classList.toggle('mini', grounded && !!stand && stand.kind === 'dockin');
    root.classList.toggle('walking', grounded && Math.abs(vx) > 8);
    const air = !grounded && !flying;
    const sy = air ? 1 + Math.min(0.18, Math.abs(vy) / 3600) : 1;
    lean.style.transform = reduced ? '' : `rotate(${clamp(vx * (flying ? 0.012 : 0.02), -9, 9).toFixed(1)}deg) scale(${(1 / sy).toFixed(3)}, ${sy.toFixed(3)})`;
  }

  function step(dt) {
    const S = SIZE();
    if (dragging) {
      const ox = pos.x;
      pos.x += (dragT.x - pos.x) * 0.38; pos.y += (dragT.y - pos.y) * 0.38;
      vx = (pos.x - ox) / Math.max(dt, 0.001) * 0.6; poseUpdate(); return;
    }
    if (hold) {
      const k = Math.min(1, dt * 7), ox = pos.x;
      pos.x += (hold.x - pos.x) * k; pos.y += (hold.y + Math.sin(performance.now() / 380) * 5 - pos.y) * k;
      vx = (pos.x - ox) / Math.max(dt, 0.001) * 0.5; vy = 0; grounded = false; poseUpdate(); return;
    }
    if (flying) { flyStep(dt); poseUpdate(); return; }
    if (grounded) {
      const r = rectOf(stand);
      if (!r) { grounded = false; vy = 0; stand = null; }
      else {
        pos.x = r.left + offX;                                   // ride the surface if it moves
        if (walkTarget != null && !hovering && !sleeping) {
          const d = walkTarget - (pos.x + S / 2);
          const sx = Math.sign(d) * Math.min(Math.abs(d), walkSpeed * dt);
          pos.x += sx; offX += sx; vx = sx / dt;
          if (Math.abs(d) < 2) { walkTarget = null; vx = 0; if (walkRes) { const f = walkRes; walkRes = null; f(true); } }
        } else vx = 0;
        const c = pos.x + S / 2;
        if (c < r.left - 12 || c > r.right + 12) { grounded = false; vy = 0; stand = null; }   // walked off an edge
        else pos.y = r.top - S + FEET;
      }
    }
    if (!grounded) {
      const prev = feetY();
      vy += G * dt; pos.x += vx * dt; pos.y += vy * dt;
      if (!landRes && !reduced && started && !away && vy > 380 && Date.now() - flyCool > 1500) { autoFly(); return poseUpdate(); }
      if (pos.x < 0) { pos.x = 0; vx = Math.abs(vx); }
      if (pos.x > vw - S) { pos.x = vw - S; vx = -Math.abs(vx); }
      if (vy > 0) {
        const f = feetY(), c = pos.x + S / 2;
        let best = null;
        const cands = surfaces.slice();
        const ls = rectOf(lastStand); if (ls) cands.push({ el: lastStand.el, kind: lastStand.kind, ...ls });
        for (const p of cands) {
          if (c < p.left + 4 || c > p.right - 4) continue;
          if (p.top >= prev - 3 && p.top <= f + 3 && (!best || p.top < best.top)) best = p;
        }
        if (best) land(best);
        else if (pos.y > vh + 60) { const fl = surfaces.find((p) => p.kind === 'floor'); if (fl) land(fl); }
      }
    }
    poseUpdate();
  }

  let lastT = 0;
  function loop(t) {
    raf = 0;
    if (document.hidden) return;
    const dt = Math.min(0.033, (t - lastT) / 1000 || 0.016);
    lastT = t;
    if (!started || away) { setTimeout(wake, 300); return; }
    if (t - surfT > 120) { surfaces = collect(); surfT = t; }
    step(dt);
    render();
    updateLook();
    if (sleeping && grounded && vx === 0) setTimeout(wake, 100);
    else raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(loop); }

  function spawn(x) {
    pos.x = clamp(x, 8, vw - SIZE() - 8); pos.y = -SIZE() - 30;
    grounded = false; stand = null; vx = 0; vy = 0; walkTarget = null;
    render(); wake();
  }

  /* ---------- moving around ---------- */
  function walkTo(c, speed = 80, timeout = 7000) {
    const S = SIZE(), r = rectOf(stand);
    if (r) c = clamp(c, r.left + S * 0.35, r.right - S * 0.35);
    return new Promise((res) => {
      walkTarget = c; walkSpeed = speed; walkRes = res;
      setTimeout(() => { if (walkRes === res) { walkTarget = null; walkRes = null; res(false); } }, timeout);
    });
  }

  function planFrom(x0, y0, p, landC) {
    const S = SIZE();
    const x1 = clamp(landC, p.left + S * 0.3, p.right - S * 0.3), y1 = p.top;
    const apex = Math.min(y0, y1) - 60, rise = y0 - apex;
    if (rise > 330) return null;
    const v0 = -Math.sqrt(2 * G * rise);
    const T = -v0 / G + Math.sqrt(2 * Math.max(0, y1 - apex) / G);
    const vxx = (x1 - x0) / T;
    if (Math.abs(vxx) > 560) return null;
    return { vx: vxx, vy: v0, T, x1 };
  }

  function jumpTo(p, landC) {
    const j = planFrom(midX(), feetY(), p, landC);
    if (!j) return Promise.resolve(false);
    return new Promise((res) => {
      grounded = false; stand = null; vx = j.vx; vy = j.vy;
      snd('poppyJump');
      landRes = (st) => res(sameSurf(st, p));
      setTimeout(() => { if (landRes) { landRes = null; res(false); } }, j.T * 1000 + 1800);
    });
  }

  function bounceUp(power = 520) {
    return new Promise((res) => {
      if (!grounded) return res(false);
      grounded = false; lastStand = stand; stand = null; vx = 0; vy = -power;
      landRes = () => res(true);
      setTimeout(() => { if (landRes) { landRes = null; res(false); } }, 2500);
    });
  }

  // breadth-first search over the surfaces she can hop between
  function route(from, to) {
    const S = SIZE();
    const nodes = surfaces;
    const idx = (s) => nodes.findIndex((n) => sameSurf(n, s));
    const a = idx(from), b = idx(to);
    if (a < 0 || b < 0) return null;
    const prev = new Map([[a, null]]);
    const q = [a];
    while (q.length) {
      const i = q.shift();
      if (i === b) break;
      const n = nodes[i];
      nodes.forEach((m, j) => {
        if (prev.has(j)) return;
        const lx = clamp((m.left + m.right) / 2, n.left + S * 0.35, n.right - S * 0.35);
        if (planFrom(lx, n.top, m, lx)) { prev.set(j, i); q.push(j); }
      });
    }
    if (!prev.has(b)) return null;
    const path = [];
    for (let k = b; k !== null; k = prev.get(k)) path.unshift(nodes[k]);
    return path.slice(1);
  }

  async function routeTo(to, finalX) {
    const S = SIZE();
    if (sameSurf(stand, to)) { await walkTo(finalX, 110); return true; }
    const path = route(stand, to);
    if (!path) return false;
    for (const next of path) {
      const here = rectOf(stand); if (!here) return false;
      const lx = clamp(next === to ? finalX : (next.left + next.right) / 2, here.left + S * 0.35, here.right - S * 0.35);
      await walkTo(lx, 120);
      const lc = next === to ? finalX : lx;
      const down = next.top > feetY() + 40 && lc > here.left && lc < here.right;
      if (down) await fly(next, lc);
      else if (!(await jumpTo(next, lc))) return false;
      await wait(120);
    }
    await walkTo(finalX, 110);
    return true;
  }

  async function poof(p, x) {                   // no way to hop there: she flies (or just appears with reduced motion)
    if (!reduced) { await fly(p, x); return; }
    pos.x = clamp(x - SIZE() / 2, 8, vw - SIZE() - 8); pos.y = p.top - SIZE() + FEET;
    grounded = true; stand = { el: p.el, kind: p.kind }; lastStand = stand; offX = pos.x - p.left; vx = 0; vy = 0; walkTarget = null;
    render();
  }

  // she goes to the thing she wants to point out: onto the nearest surface to it
  async function routeToElement(el) {
    const r = el.getBoundingClientRect(), S = SIZE();
    const ex0 = r.left + r.width / 2, ey0 = r.top + r.height / 2;
    let best = null, bd = 1e9;
    for (const p of surfaces) {
      const ex = clamp(ex0, p.left, p.right);
      const d = Math.hypot(ex - ex0, p.top - ey0) + (p.kind === 'floor' ? 160 : 0);
      if (d < bd) { bd = d; best = p; }
    }
    if (!best) return;
    const fx = clamp(ex0, best.left + S * 0.35, best.right - S * 0.35);
    if (reduced || !(await routeTo(best, fx))) await poof(best, fx);
  }

  /* ---------- eyes ---------- */
  let ry = 0, rx = 0, spinA = 0, spinX = 0, turnOv = null, lastLookT = performance.now();
  const p3d = $('.poppy-3d', root);
  function spin3d() { if (!reduced && !spinA) { spinA = 360; snd('poppyBlip', 1.4); } }
  async function scan3d() { if (reduced) return; turnOv = -40; await wait(650); turnOv = 40; await wait(900); turnOv = 0; await wait(450); turnOv = null; }
  function turn3d(dx, dy) {
    const now = performance.now(), dt = Math.min(0.05, (now - lastLookT) / 1000); lastLookT = now;
    let tR = clamp(dx / 260, -1, 1) * 36, tX = -clamp(dy / 260, -1, 1) * 14;
    if (turnOv != null) { tR = turnOv; tX = 0; }
    if (sleeping) { tR = 0; tX = 12; }
    if (reduced) { tR = 0; tX = 0; }
    const k = Math.min(1, dt * 7); ry += (tR - ry) * k; rx += (tX - rx) * k;
    if (spinA > 0) { const st = Math.min(spinA, dt * 760); spinA -= st; spinX += st; if (spinA <= 0) spinX = 0; }
    p3d.style.setProperty('--ry', (ry + spinX).toFixed(1) + 'deg'); p3d.style.setProperty('--rx', rx.toFixed(1) + 'deg');
  }
  function updateLook() {
    const c = center();
    const src = lookOverride || (grounded && Math.abs(vx) > 8 ? { x: c.x + Math.sign(vx) * 400, y: c.y } : (cursor.has ? cursor : null));
    if (!src || reduced) { lookG.style.transform = 'translate(0,0)'; turn3d(0, 0); return; }
    const dx = src.x - c.x, dy = src.y - c.y, d = Math.hypot(dx, dy) || 1;
    turn3d(dx, dy);
    const m = Math.min(1, d / 260) * 10;
    lookG.style.transform = `translate(${((dx / d) * m).toFixed(1)}px, ${((dy / d) * m * 0.8).toFixed(1)}px)`;
  }

  function blink(wink) {
    if (reduced || sleeping) return;
    const em = root.dataset.emotion;
    if (em === 'happy' || em === 'love') return;
    const els = wink ? [rand(eyes)] : eyes;
    els.forEach((el) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.05)', offset: 0.45 }, { transform: 'scaleY(.05)', offset: 0.6 }, { transform: 'scaleY(1)' }],
        { duration: wink ? 430 : 230, easing: 'ease-in-out' });
    });
  }
  (function idleBlink() {
    setTimeout(() => { if (started && !away) blink(Math.random() < 0.24); idleBlink(); }, 2300 + Math.random() * 2000);
  })();

  /* ---------- moods ---------- */
  const baseEmotion = () => (sleeping ? 'sleepy' : 'neutral');
  function feel(name, ms) {
    clearTimeout(feelT);
    root.dataset.emotion = name;
    if (ms) feelT = setTimeout(() => { root.dataset.emotion = baseEmotion(); }, ms);
  }
  function hop() {
    if (reduced) return;
    $('.poppy-body', root).animate([
      { transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(-14px) scale(.97,1.04)', offset: 0.35 },
      { transform: 'translateY(0) scale(1.05,.95)', offset: 0.7 }, { transform: 'translateY(0) scale(1,1)' },
    ], { duration: 460, easing: 'ease-out' });
  }
  function shake() {
    if (reduced) return;
    btn.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px) rotate(-4deg)' }, { transform: 'translateX(5px) rotate(4deg)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 380 });
  }

  /* ---------- speech ---------- */
  function placeBubble() {
    const x = pos.x, s = SIZE();
    bubble.classList.toggle('is-left', x < 140);
    bubble.classList.toggle('is-right', x > vw - s - 140);
    root.classList.toggle('bubble-below', pos.y < 150);
  }

  const mascotsOff = () => document.documentElement.dataset.mascots === 'off';
  function canSpeak(o = {}) {
    const pr = o.priority ?? 1;
    if (!started || away || mascotsOff()) return false;
    if (speaking && pr <= curPriority) return false;
    if (!o.force && Date.now() - lastSpoke < 3500 && pr < 3) return false;
    return true;
  }

  async function say(lines, o = {}) {
    const pr = o.priority ?? 1;
    if (!canSpeak(o)) return false;
    const my = ++token;
    speaking = true; curPriority = pr; lastSpoke = Date.now();
    const arr = Array.isArray(lines) ? lines : [lines];
    if (o.emotion) feel(o.emotion);
    if (o.sound) snd(o.sound);
    const pitch = o.pitch || 1;
    for (const line of arr) {
      if (my !== token) return false;
      bubble.classList.remove('show');
      await wait(reduced ? 0 : 160);
      if (my !== token) return false;
      bubble.innerHTML = '<span class="poppy-dots"><i></i><i></i><i></i></span>';
      bubble.classList.add('show');
      await wait(reduced ? 0 : 320);
      if (my !== token) return false;
      bubble.textContent = '';
      if (reduced) bubble.textContent = line;
      else {
        let n = 0;
        for (const ch of Array.from(line)) {
          if (my !== token) return false;
          const sp = document.createElement('span');
          sp.className = 'poppy-ch';
          sp.textContent = ch;
          bubble.appendChild(sp);
          if (ch !== ' ' && n++ % 2 === 0) snd('poppyBlip', pitch);
          await wait(/[,.!?]/.test(ch) ? 95 : ch === ' ' ? 24 : 17 + Math.random() * 12);
        }
      }
      await wait(Math.max(1300, line.length * 48));
    }
    if (my !== token) return false;
    bubble.classList.remove('show');
    speaking = false; curPriority = 0; lastSpoke = Date.now();
    if (o.emotion && !o.keep) root.dataset.emotion = baseEmotion();
    return true;
  }

  // a reaction to something the visitor did; each kind is rate-limited so she never nags
  function react(kind, lines, o = {}) {
    const now = Date.now();
    if (cool[kind] && now - cool[kind] < (o.every || 20000)) return;
    if (sleeping) return;
    const opts = { priority: 1, ...o };
    if (!canSpeak(opts)) return;
    cool[kind] = now;
    say(lines, opts);
  }

  /* ---------- pokes ---------- */
  const PACKS = [
    [['Hii! ♡', "I'm Poppy. I live here."], ['Boop!', 'That tickled.'], ['Hehe, you found me.'], ['You clicked me!', 'Okay fine... I like attention a little.']],
    [['Oh? Back again?', 'You really enjoy poking blue circles, huh?'], ['Excuse meee.', 'Personal space is a concept, you know.'], ['Again?!', "You're lucky I'm adorable."]],
    [['Poke detected.', 'Annoyance level: medium.', 'Drama level: fabulous.'], ['Tiny complaint incoming.', 'You are disturbing a very important blue creature.'], ['Okay wow.', "That's a lot of clicking.", "I'm judging you... lovingly."]],
    [['STOP. POKING. ME. 😤'], ["I'm telling Noemane about this.", "(He won't care. But still.)"], ['My eye is twitching.', 'Look. It is twitching.']],
  ];

  btn.addEventListener('click', () => {
    if (suppressClick) return;
    wakeUp(true);
    clicks++;
    lastActivity = Date.now();
    clearTimeout(calmT);
    calmT = setTimeout(() => { if (clicks >= 5 && !away) say(['Okay... I forgive you.', 'A little.'], { priority: 2, emotion: 'happy', sound: 'poppyHappy' }); clicks = 0; }, 7000);
    hop();
    if (clicks <= 2) { feel('happy', 1800); snd('poppyBoop'); say(rand(PACKS[0]), { priority: 5, force: true }); }
    else if (clicks <= 4) { feel('surprised', 900); snd('poppySurprised'); blink(true); say(rand(PACKS[1]), { priority: 5, force: true }); }
    else if (clicks <= 7) { feel('annoyed', 2600); snd('poppyAnnoyed'); say(rand(PACKS[2]), { priority: 5, force: true, pitch: 0.85 }); }
    else if (clicks <= 9) { feel('angry', 3000); snd('poppyAngry'); shake(); say(rand(PACKS[3]), { priority: 5, force: true, pitch: 0.7 }); }
    else { storm(); }
  });

  async function storm() {
    feel('angry'); snd('poppyAngry'); shake();
    await say(["That's it. I'm leaving.", 'Bye. 😤'], { priority: 6, force: true, pitch: 0.7, keep: true });
    away = true; root.classList.add('is-away'); clicks = 0;
    await wait(14000);
    away = false; speaking = false;
    spawn(Math.random() * (vw - 200) + 100);
    root.classList.remove('is-away'); feel('happy', 2500); snd('poppyHappy');
    say(['...Fine, I am back.', 'But no more poking. Deal?'], { priority: 6, force: true });
  }

  /* ---------- sleep / wake ---------- */
  function wakeUp(quiet) {
    lastActivity = Date.now();
    if (!sleeping) return;
    sleeping = false; root.classList.remove('is-sleeping');
    feel('surprised', 1000); snd('poppySurprised'); hop();
    if (!quiet) say(rand([["Huh?! I wasn't sleeping. 👀"], ['Oh! You are back!'], ['Five more minutes... oh. Hi!']]), { priority: 2, force: true });
  }
  setInterval(() => {
    if (!started || away || sleeping || speaking) return;
    if (Date.now() - lastActivity > 50000) {
      sleeping = true; root.classList.add('is-sleeping'); feel('sleepy'); snd('poppySleepy');
    }
  }, 2000);

  /* ---------- tips: she points out things to try ---------- */
  const visible = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const pick = (sel) => [...document.querySelectorAll(sel)].find(visible);

  const TIPS = [
    { id: 'work', sel: '[data-open="work"]:not(.finder-file)', lines: ['Psst... open the Work folder 👉', "That's where the good stuff lives."] },
    { id: 'about', sel: '[data-open="about"]', lines: ["Wanna know who's behind all this?", 'Open About Me 👀'] },
    { id: 'wheel', sel: '#tint-wheel', desktop: true, lines: ['See that rainbow circle?', "Pick any colour. I'll change with you 🌈"] },
    { id: 'gravity', sel: '#gravity-toggle', desktop: true, lines: ['Flip the Gravity switch.', 'I dare you. 😈'] },
    { id: 'notes', sel: '[data-open="notes"]', lines: ['Leave a note for Noemane ✍️', 'Press Send and it lands in his inbox.'] },
    { id: 'mediassive', sel: '.finder-file[data-open="mediassive"]', need: 'win:work', lines: ['That folder with the lock 🔒', 'Private client work. Clients and recruiters can ask for the password.'] },
    { id: 'ctx', sel: null, desktop: true, lines: ['Did you know you can right-click the desktop?', 'You can change the wallpaper there 🎨'] },
    { id: 'photos', sel: '[data-open="photos"]', lines: ['Browse the Photos app 📸', 'Some of them are my favourites.'] },
    { id: 'spotlight', sel: '.menu-search-btn', desktop: true, lines: ['Lost? Press Ctrl or Cmd + K.', 'Spotlight finds everything 🔍'] },
    { id: 'mail', sel: '[data-open="mail"]', lines: ['Got a project in mind?', 'Open Mail and say hi 📬'] },
    { id: 'maps', sel: '[data-open="maps"]', lines: ['Curious where Noemane works from?', 'Maps knows 🗺️'] },
  ];

  async function suggest(tip, el) {
    seen.add('tip:' + tip.id); tipsGiven++; lastTip = Date.now();
    if (el && !phone()) {
      lookOverride = null;
      busy = true; await routeToElement(el); busy = false;
      const r = el.getBoundingClientRect();
      lookOverride = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    if (el) { el.classList.add('poppy-glow'); setTimeout(() => el.classList.remove('poppy-glow'), 4200); }
    hop();
    await say(tip.lines, { priority: 2, emotion: 'happy', sound: 'poppyHi', force: true });
    setTimeout(() => { lookOverride = null; wake(); }, 1800);
  }

  setInterval(() => {
    if (!started || away || sleeping || speaking || busy || !grounded || mascotsOff()) return;
    const idleFor = Date.now() - lastActivity;
    if (idleFor < 9000 || Date.now() - lastTip < 32000 || tipsGiven >= 8) return;
    for (const t of TIPS) {
      if (seen.has('tip:' + t.id) || seen.has(t.id)) continue;
      if (t.desktop && phone()) continue;
      if (t.need && !seen.has(t.need)) continue;
      const el = t.sel ? pick(t.sel) : null;
      if (t.sel && !el) continue;
      suggest(t, el);
      break;
    }
  }, 4000);

  /* ---------- spying: she reacts to what you open and do ---------- */
  const WIN_LINES = {
    work: [['Ooh, the Work folder 👀', 'Take your time. Everything in here has a story.'], 'happy'],
    about: [["That's the human behind it all.", "I'm cuter, obviously."], 'happy'],
    notes: [['Writing something? ✍️', 'Press Send and it reaches Noemane.'], 'happy'],
    mail: [['Ooh, mail! 📬', "Say hi. He's friendly, promise."], 'happy'],
    photos: [['Pretty pics, right? 📸', 'Click one to zoom in.'], 'happy'],
    maps: [['Tangier! 🌍', 'Where the magic (and the coffee) happens.'], 'happy'],
    
  };

  document.querySelectorAll('.os-window').forEach((w) => {
    const id = w.id.replace(/^win-/, '');
    let was = w.classList.contains('is-visible');
    new MutationObserver(() => {
      const now = w.classList.contains('is-visible');
      if (now && !was) {
        seen.add('win:' + id); seen.add(id); lastActivity = Date.now(); wakeUp(true);
        if (id !== 'case-viewer') setTimeout(() => openTour(w, id), 500);
        const l = WIN_LINES[id];
        if (l) react('win:' + id, l[0], { emotion: l[1], sound: 'poppyHi', every: 45000 });
        if (document.querySelectorAll('.os-window.is-visible').length >= 4) react('many', ['Wow. Someone loves multitasking. 😅'], { emotion: 'surprised', sound: 'poppySurprised', every: 90000 });
      }
      was = now;
    }).observe(w, { attributes: true, attributeFilter: ['class'] });
  });

  const WALL = {
    aero: 'Shards! Ouch... but pretty. ✨', waves: 'Waves. I feel calm already. 🌊', dither: 'Retro dither. Very cool. 🎮',
    spiral: "Whoa, a tunnel. Don't get dizzy. 🌀", liquid: 'The classic. Respect. 💧',
  };
  window.addEventListener('wallpaper:set', (e) => {
    seen.add('ctx'); lastActivity = Date.now(); wakeUp(true);
    const id = (e.detail && (e.detail.id || e.detail)) || '';
    react('wall', [WALL[id] || 'New wallpaper! Ooh. ✨', 'I approve.'], { emotion: 'happy', sound: 'poppyHappy', every: 12000 });
  });

  let tintT = 0;
  new MutationObserver(() => {
    seen.add('wheel'); lastActivity = Date.now();
    clearTimeout(tintT);
    tintT = setTimeout(() => react('tint', ['I changed colour too, see? 😎', 'Matching the vibe.'], { emotion: 'happy', sound: 'poppyLove', every: 25000 }), 1500);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tint', 'style'] });

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    lastActivity = Date.now(); wakeUp(true);
    if (t.closest('#gravity-toggle')) {
      seen.add('gravity');
      setTimeout(() => {
        const on = $('#gravity-toggle')?.getAttribute('aria-checked') === 'true';
        react('gravity', on ? ['WHOA! Everything is falling!! 😱', 'Hold on to your icons!'] : ['Phew. Gravity is off.', 'I was getting nervous.'], { emotion: on ? 'surprised' : 'happy', sound: on ? 'poppySurprised' : 'poppyHappy', every: 4000 });
      }, 120);
    } else if (t.closest('#sound-toggle')) {
      setTimeout(() => {
        const muted = $('#sound-toggle')?.getAttribute('aria-pressed') === 'true';
        react('mute', muted ? ['No sound? 😢', 'I practised my cute noises for you...'] : ['Yay, sound is back! 🔊', 'Hear that? That was me.'], { emotion: muted ? 'sad' : 'happy', sound: muted ? undefined : 'poppyHappy', every: 4000 });
      }, 120);
    } else if (t.closest('#trash-dock')) {
      react('trash', ["Hey! Don't throw me in there. 🥺"], { emotion: 'surprised', sound: 'poppySurprised', every: 60000 });
    } else if (t.closest('.menu-search-btn')) {
      seen.add('spotlight');
      react('spot', ['Searching? 🔍', 'Type "Work" and hit enter.'], { emotion: 'happy', sound: 'poppyHi', every: 60000 });
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    lastActivity = Date.now(); wakeUp(true);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { seen.add('spotlight'); react('spot', ['Ooh, a pro. Keyboard shortcuts! ⌨️'], { emotion: 'happy', sound: 'poppyHi', every: 60000 }); }
  }, true);

  document.addEventListener('contextmenu', () => {
    seen.add('ctx');
    setTimeout(() => { if (pick('.ctx-menu:not([hidden])')) react('ctx', ['Psst, pick a wallpaper from that menu. 🎨'], { emotion: 'happy', sound: 'poppyHi', every: 90000 }); }, 200);
  }, true);

  // the private folder: password popup
  new MutationObserver((muts) => {
    for (const m of muts) m.addedNodes.forEach((n) => {
      if (n.nodeType === 1 && n.classList.contains('ml-overlay')) {
        react('private', ['Shhh... 🤫', "That's the secret stuff. I saw nothing."], { emotion: 'surprised', sound: 'poppySurprised', every: 30000 });
      }
    });
  }).observe(document.body, { childList: true });
  if (window.Sound) {
    const od = Sound.denied, ou = Sound.unlock;
    Sound.denied = function () { od.apply(this, arguments); say(['Wrong password. 🕵️', 'Suspicious...'], { priority: 3, force: true, emotion: 'annoyed' }); };
    Sound.unlock = function () { ou.apply(this, arguments); feel('love', 3000); hop(); say(["You're in! ✨", 'Welcome, VIP.'], { priority: 3, force: true, emotion: 'love' }); };
  }

  // coming back to the tab
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 20000) {
      wakeUp(true); lastActivity = Date.now();
      react('back', ["You're back! I missed you. 🥹"], { emotion: 'love', sound: 'poppyLove', every: 60000, priority: 2 });
    }
  });

  btn.addEventListener('pointerenter', () => { hovering = true; });
  btn.addEventListener('pointerleave', () => { hovering = false; });

  /* ---------- picking her up: drag her somewhere and she drops down onto whatever is below ---------- */
  function startDrag() {
    dragging = true; hold = null; walkTarget = null;
    if (flying) { flying = false; if (flyS) flyS.res(false); flyS = null; }
    landRes = null; grounded = false; stand = null; vy = 0;
    wakeUp(true); lastActivity = Date.now();
    dragT = { x: pos.x, y: pos.y }; root.classList.add('is-held');
    feel('surprised', 1200); snd('poppySurprised'); wake();
    say(rand([['Whoa! Put me down gently!'], ['Wheee! 🎈'], ["Hey, I'm flying! Sort of."]]), { priority: 5, force: true });
  }
  function endDrag() {
    dragging = false; root.classList.remove('is-held'); hovering = false;
    vx = 0; vy = 0; grounded = false; lastStand = null; landRes = () => {};   // fall by herself, no auto-flight
    feel('happy', 1800); snd('poppyHappy'); wake();
    say(rand([['Nice spot! 💙'], ['Home sweet home! 🏠'], ['Ooh, I like it here.']]), { priority: 4, force: true });
  }
  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragPd = { x: e.clientX, y: e.clientY, moved: false };
    try { btn.setPointerCapture(e.pointerId); } catch (er) {}
  });
  btn.addEventListener('pointermove', (e) => {
    if (!dragPd) return;
    if (!dragPd.moved && Math.hypot(e.clientX - dragPd.x, e.clientY - dragPd.y) > 6) { dragPd.moved = true; startDrag(); }
    if (dragging) dragT = { x: clamp(e.clientX - SIZE() / 2, 0, vw - SIZE()), y: clamp(e.clientY - SIZE() * 0.4, 30, vh - SIZE()) };
  });
  const dragUp = () => { const m = dragPd && dragPd.moved; dragPd = null; if (m) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 80); endDrag(); } };
  btn.addEventListener('pointerup', dragUp);
  btn.addEventListener('pointercancel', dragUp);

  // used by her friends: float at a spot (e.g. in the circle round selected text), then let go
  function holdAt(x, y, lx, ly) {
    if (dragging || away) return;
    hold = { x: clamp(x - SIZE() / 2, 0, vw - SIZE()), y: clamp(y - SIZE() / 2, 30, vh - SIZE()) };
    lookOverride = lx != null ? { x: lx, y: ly } : null;
    if (flying) { flying = false; if (flyS) flyS.res(false); flyS = null; }
    landRes = null; grounded = false; stand = null; walkTarget = null; wake();
  }
  function releaseHold() {
    if (!hold) return;
    hold = null; lookOverride = null; vx = 0; vy = 0; landRes = () => {}; lastStand = null; wake();
  }

  /* ---------- director: she does her own thing ---------- */
  const caseWin = () => $('#win-case-viewer');
  const caseOpen = () => { const w = caseWin(); return !!w && w.classList.contains('is-visible'); };
  let inCase = false;

  function quip(text, ms = 1900, emotion) {
    if (speaking || Date.now() - lastQuip < 9000) return;
    lastQuip = Date.now();
    bubble.textContent = text; root.classList.add('is-talking'); placeBubble();
    if (emotion) feel(emotion, ms);
    clearTimeout(quip.t);
    quip.t = setTimeout(() => { if (!speaking) root.classList.remove('is-talking'); }, ms);
  }

  async function flip() {
    if (reduced) return;
    const dir = Math.random() < 0.5 ? -1 : 1;
    body.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${360 * dir}deg)` }], { duration: 620, easing: 'ease-in-out' });
    await bounceUp(560);
  }
  async function dance() {
    feel('happy', 3200); snd('poppyHappy');
    for (let i = 0; i < 6 && !hovering && !away; i++) {
      body.animate([{ transform: 'rotate(0) translateY(0)' }, { transform: `rotate(${i % 2 ? 12 : -12}deg) translateY(-9px)`, offset: 0.5 }, { transform: 'rotate(0) translateY(0)' }], { duration: 300, easing: 'ease-in-out' });
      snd('poppyBlip', 0.9 + (i % 3) * 0.18);
      await wait(300);
    }
  }
  async function sneeze() {
    quip('…ah… ah…', 1100); feel('surprised', 900);
    await wait(1000);
    snd('poppySurprised'); quip('ACHOO! 🤧', 1400); shake(); hop();
  }
  async function yawn() { feel('sleepy', 2200); snd('poppySleepy'); quip('*yaaawn* 🥱', 2000); await wait(2200); }
  async function knock() {
    quip('Knock knock! 🚪', 1800);
    for (let i = 0; i < 3 && grounded; i++) { await bounceUp(300); await wait(120); }
  }
  async function zoomies() {
    const r = rectOf(stand); if (!r) return;
    quip('ZOOMIES! 💨', 1500, 'happy');
    await walkTo(r.right - SIZE() * 0.5, 420, 3000);
    await walkTo(r.left + SIZE() * 0.5, 420, 3000);
    await walkTo((r.left + r.right) / 2, 300, 3000);
  }
  async function peek() {
    const r = rectOf(stand); if (!r || stand.kind === 'floor') return;
    const edge = Math.random() < 0.5 ? r.left + SIZE() * 0.1 : r.right - SIZE() * 0.1;
    await walkTo(edge, 70, 5000);
    quip('Whoa, high up! 😳', 2000, 'surprised'); snd('poppySurprised');
    await wait(1800);
    walkTarget = null;
    // walk back inwards so she doesn't tumble off
    await walkTo((r.left + r.right) / 2, 80, 5000);
  }
  async function wave() { feel('happy', 2000); snd('poppyHi'); quip('Hi! 👋', 1800); hop(); await wait(1200); }
  async function lookAround() {
    for (const p of [-1, 1, -1]) { lookOverride = { x: midX() + p * 400, y: pos.y + 20 }; await wait(650); }
    lookOverride = null;
  }

  async function showOff() {
    if (Math.random() < 0.5) await scan3d();
    else { spin3d(); quip(rand(['Ta-daa! ✨', 'Look, I have depth!', 'Now in 3D!', 'Spin cycle! 🌀']), 1800, 'happy'); await wait(1000); }
  }
  const FUNNY = [flip, dance, sneeze, yawn, knock, zoomies, peek, wave, showOff, showOff];

  async function wander() {
    const r = rectOf(stand); if (!r) return;
    const S = SIZE();
    await walkTo(r.left + S * 0.4 + Math.random() * (r.right - r.left - S * 0.8), 70 + Math.random() * 50);
  }
  async function hopSomewhere() {
    const here = stand;
    const w = { window: 4, text: 3, dockin: 3, dock: 2, widget: 1, icon: 1, floor: 1 };
    const pool = [];
    surfaces.forEach((q) => { if (sameSurf(q, here)) return; for (let i = 0; i < (w[q.kind] || 1); i++) pool.push(q); });
    if (!pool.length) return;
    const to = rand(pool), S = SIZE();
    const fx = clamp(to.left + S * 0.4 + Math.random() * Math.max(1, to.right - to.left - S * 0.8), to.left + S * 0.35, to.right - S * 0.35);
    if (!reduced && Math.random() < 0.22) await fly(to, fx);
    else if (!(await routeTo(to, fx))) await poof(to, fx);
    if (to.kind === 'dockin' && stand && stand.kind === 'dockin') { quip(rand(['Living in the dock now. 🏠', 'Tiny me, tiny icons.', 'Look, I am an app! 📱']), 2400, 'happy'); }
  }

  async function caseMode() {
    inCase = true; busy = true;
    feel('love', 2600); snd('poppyLove');
    await wait(500);
    await say(rand([['A case study! 🤩', 'This is the good stuff!'], ["Ooh, now we're talking! 🤩"], ['Yes! Read it all. 🥹']]), { priority: 3, emotion: 'love', force: true });
    await flip();
    const w = caseWin();
    while (caseOpen() && !away && started) {
      const rect = w && w.getBoundingClientRect();
      const top = rect && surfaces.find((p) => p.el === w);
      if (!top) { await wait(700); continue; }
      if (!sameSurf(stand, top)) {
        const fx = clamp(rect.left + rect.width * (0.25 + Math.random() * 0.5), top.left + 30, top.right - 30);
        if (!(await routeTo(top, fx))) await poof(top, fx);
      }
      if (hovering || speaking) { await wait(500); continue; }
      feel('happy', 1800);
      const roll = Math.random();
      if (roll < 0.5) { for (let i = 0; i < 2 && caseOpen(); i++) { snd('poppyHappy'); await bounceUp(380); await wait(150); } }
      else if (roll < 0.7) await dance();
      else if (roll < 0.82) await flip();
      else if (roll < 0.94) await wander();
      else quip(rand(['Nice work! 👏', 'I love this one. 💙', 'So pretty... 😍', 'Keep scrolling! 👀']), 2200, 'love');
      await wait(500 + Math.random() * 900);
    }
    inCase = false; busy = false;
    if (!away) { feel('happy', 1800); quip('Aww, that was fun. 💙', 2200); }
  }

  (async function director() {
    for (;;) {
      await wait(900 + Math.random() * 2100);
      if (!started || away || sleeping || busy || hovering || !grounded || dragging || hold) continue;
      if (document.hidden || mascotsOff()) continue;
      if (caseOpen() && !inCase) { caseMode(); continue; }
      if (reduced) continue;
      if (Date.now() - lastActivity > 50000) continue;
      busy = true;
      try {
        const r = Math.random();
        if (speaking) { if (r < 0.5) await wander(); }
        else if (r < 0.28) await wander();
        else if (r < 0.43) await lookAround();
        else if (r < 0.70) await rand(FUNNY)();
        else if (r < 0.95) await hopSomewhere();
        else if (cursor.has) { lookOverride = { x: cursor.x, y: cursor.y }; await wait(1500); lookOverride = null; }
      } catch (e) {}
      walkTarget = null; busy = false;
    }
  })();

  /* ---------- curious about windows: she goes to a window you opened or moved and watches your cursor ---------- */
  let lastCurious = 0;
  async function curious(w, why) {
    if (!started || away || sleeping || busy || hovering || reduced || phone() || !w || mascotsOff()) return;
    if (w.id === 'win-case-viewer' && why === 'open') return;       // case studies get the big reaction instead
    if (Date.now() - lastCurious < 12000) return;
    lastCurious = Date.now(); busy = true;
    try {
      await wait(450);
      surfaces = collect(); surfT = performance.now();
      const top = surfaces.find((p) => p.el === w);
      if (!top) return;
      const S = SIZE();
      const rect = w.getBoundingClientRect();
      const fx = clamp(cursor.has ? cursor.x : (rect.left + rect.right) / 2, top.left + S * 0.4, top.right - S * 0.4);
      if (!sameSurf(stand, top)) { if (!(await routeTo(top, fx))) await poof(top, fx); }
      feel('surprised', 700); snd('poppyBlip', 1.3);
      quip(rand(why === 'move' ? ['Ooh, you moved it! 👀', 'Wait, where are we going?', 'Whee, a new spot!'] : ['Ooh, what is this? 👀', 'Hmm... interesting.']), 2400);
      const end = Date.now() + 7000;
      while (Date.now() < end && !away && !hovering && started && grounded) {
        if (cursor.has) { lookOverride = { x: cursor.x, y: cursor.y }; }
        const tilt = Math.random() < 0.5 ? -10 : 10;
        body.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${tilt}deg)` }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' });
        if (cursor.has) {
          const r = rectOf(stand);
          if (r && Math.random() < 0.7) await walkTo(clamp(cursor.x, r.left + S * 0.4, r.right - S * 0.4), 55, 1500);
        }
        await wait(700);
      }
      lookOverride = null;
    } finally { lookOverride = null; walkTarget = null; busy = false; }
  }


  /* ---------- opening a folder/app: she goes to its icon, twirls around your cursor, flies to the window and plays ---------- */
  const APP_FOCUS = {
    work: ['Focus tip: open any .case file for the full story.', 'Every project explains the problem, the goal and the process.'],
    about: ['Focus tip: scroll down for the experience and skills.'],
    mail: ['Focus tip: a short, clear message is perfect.'],
    photos: ['Focus tip: click a photo to see it bigger.'],
    maps: ['Focus tip: this is where Noemane works from.'],
    notes: ['Focus tip: Send delivers it straight to his inbox.'],
  };
  let lastTour = 0;
  async function openTour(w, id) {
    if (!started || away || sleeping || hovering || reduced || phone() || !w || mascotsOff()) return;
    if (Date.now() - lastTour < 8000) return;
    lastTour = Date.now();
    walkTarget = null; walkRes && walkRes(false);          // drop whatever she was wandering to
    for (let i = 0; busy && i < 30; i++) await wait(200);
    if (busy || !w.classList.contains('is-visible')) return;
    busy = true; lastCurious = Date.now();
    try {
      await wait(350);
      surfaces = collect(); surfT = performance.now();
      // 1. go to where the icon of that folder / app lives
      const icon = pick(`[data-open="${id}"]:not(.finder-file)`);
      if (icon && !w.contains(icon)) {
        await routeToElement(icon);
        const r = icon.getBoundingClientRect();
        lookOverride = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        feel('happy', 1400); snd('poppyHi'); hop(); await wait(600);
      }
      // 2. twirl around the area of the cursor
      if (cursor.has && grounded) {
        lookOverride = { x: cursor.x, y: cursor.y };
        const r = rectOf(stand), S = SIZE();
        if (r) await walkTo(clamp(cursor.x, r.left + S * 0.4, r.right - S * 0.4), 90, 2500);
        quip('Whee, round and round! 🌀', 1800, 'happy');
        for (let i = 0; i < 2; i++) { body.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 520, easing: 'ease-in-out' }); snd('poppyBlip', 1.2 + i * 0.3); await wait(560); }
      }
      lookOverride = null;
      // 3. fly to the top edge of the window and play
      surfaces = collect(); surfT = performance.now();
      const top = surfaces.find((q) => q.el === w);
      if (top && !away) {
        const S = SIZE();
        await fly(top, top.left + S + Math.random() * Math.max(10, top.right - top.left - S * 2));
        for (let i = 0; i < 3 && grounded && !hovering; i++) { snd('poppyHappy'); await bounceUp(400); await wait(120); }
        if (Math.random() < 0.6) await flip(); else await dance();
        const f = APP_FOCUS[id];
        if (f && !away) await say(f, { priority: 2, emotion: 'happy', sound: 'poppyHi' });
      }
    } finally { lookOverride = null; walkTarget = null; busy = false; }
  }

  // moving a window by its title bar
  let dragStart = null;
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest && e.target.closest('.window-titlebar');
    dragStart = t ? { x: e.clientX, y: e.clientY, w: t.closest('.os-window') } : null;
  }, true);
  document.addEventListener('pointerup', (e) => {
    if (!dragStart) return;
    const d = Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y), w = dragStart.w;
    dragStart = null;
    if (d > 30) { lastActivity = Date.now(); setTimeout(() => curious(w, 'move'), 200); }
  }, true);

  /* ---------- extra commentary while you read ---------- */
  // [greeting, what to focus on]
  const CASE_LINES = {
    ruvaty: ['Ruvaty! Social media scheduling, but make it pretty. 📅', 'Focus on: the approval flow, and how the coming-soon site earns platform trust.'],
    roux: ['ROUX. Mmm, this one has taste. 😋', 'Focus on: concrete, light and shadow. That is the whole identity.'],
    sura: ['Sura! Love the mood of this one. 🌿', 'Focus on: trust through precision, not decoration.'],
    'centre orl tanger': ['A real clinic, right here in Tangier. 🏥', 'Focus on: the bilingual French/Arabic booking flow.'],
    luma: ['LUMA is so clean. ✨', 'Focus on: the scroll from emotional wow down to hard technical proof.'],
    styla: ['Styla! Fashion energy. 👗', 'Focus on: how products become easy to find.'],
    aureum: ['Aureum feels expensive. 💎', 'Focus on: restraint. Look at the negative space.'],
    aetherix: ['Aetherix! Very futuristic. 🚀', 'Focus on: cinematic visuals balanced with real specs.'],
    esivo: ['Esivo! Deep tech, made approachable. 🔬', 'Focus on: making technical hardware feel credible.'],
  };
  const CASE_TIP = [['Pro tip: read "The problem" and "The goal" first.', 'That is where the thinking is. 🧠']];
  let caseSeenTitle = '', caseTimers = [];
  function caseWatch() {
    caseTimers.forEach(clearTimeout); caseTimers = [];
    const w = caseWin(); if (!w || !caseOpen()) return;
    const title = (w.querySelector('.case-title') || {}).textContent || '';
    if (!title || title === caseSeenTitle && Date.now() - caseWatch.t < 20000) return;
    caseSeenTitle = title; caseWatch.t = Date.now();
    const key = title.trim().toLowerCase();
    caseTimers.push(setTimeout(() => { if (caseOpen() && !away && !sleeping) say(CASE_LINES[key] || [`${title}... nice one. 👀`, 'Focus on: the problem and the goal.'], { priority: 3, emotion: 'happy', sound: 'poppyHi', force: false }); }, 6500));
    caseTimers.push(setTimeout(() => { if (caseOpen() && !away && !sleeping) say(rand(CASE_TIP), { priority: 2, emotion: 'happy', sound: 'poppyHi' }); }, 20000));
    caseTimers.push(setTimeout(() => { if (caseOpen() && !away && !sleeping) say([rand(CASE_MORE)], { priority: 2, emotion: 'love', sound: 'poppyLove' }); }, 45000));
  }
  let aboutTimers = [];
  function aboutWatch(open) {
    aboutTimers.forEach(clearTimeout); aboutTimers = [];
    if (!open) return;
    const w = $('#win-about');
    const ok = () => w && w.classList.contains('is-visible') && !away && !sleeping;
    aboutTimers.push(setTimeout(() => ok() && say(['Reading about Noemane? 📖', 'Born creative, lives in Tangier.'], { priority: 3, emotion: 'happy', sound: 'poppyHi' }), 6000));
    aboutTimers.push(setTimeout(() => ok() && say(["Fun fact: he's a UX/UI designer with a thing for details.", 'Two years freelancing already!'], { priority: 2, emotion: 'love', sound: 'poppyHappy' }), 22000));
    aboutTimers.push(setTimeout(() => ok() && say(['Like what you see? 💙', 'Mail him. He replies, I promise.'], { priority: 2, emotion: 'happy', sound: 'poppyHi' }), 45000));
  }
  const cw = () => caseWin();
  if (cw()) new MutationObserver(() => { caseOpen() ? caseWatch() : (caseTimers.forEach(clearTimeout), caseSeenTitle = ''); }).observe(cw(), { attributes: true, attributeFilter: ['class'] });
  if (cw()) { const t = cw().querySelector('.case-title'); if (t) new MutationObserver(() => caseOpen() && caseWatch()).observe(t, { childList: true, characterData: true, subtree: true }); }
  const aw = $('#win-about');
  if (aw) new MutationObserver(() => aboutWatch(aw.classList.contains('is-visible'))).observe(aw, { attributes: true, attributeFilter: ['class'] });

  /* ---------- selecting text: she comes over to read along ---------- */
  let lastSel = 0;
  function selectionRect() {
    const sel = getSelection();
    if (!sel || sel.isCollapsed || sel.toString().trim().length < 3 || !sel.rangeCount) return null;
    const r = sel.getRangeAt(0).getBoundingClientRect();
    if (!r.width || r.bottom < 40 || r.top > vh - 40) return null;
    return r;
  }
  let selT = 0;
  document.addEventListener('selectionchange', () => {
    clearTimeout(selT);
    selT = setTimeout(async () => {
      const r = selectionRect();
      if (document.querySelector('.pf-layer')) return;          // her friends run this one (they form a circle round the text)
      if (!r || !started || away || sleeping || busy || hovering || reduced || mascotsOff() || Date.now() - lastSel < 20000) return;
      lastSel = Date.now(); busy = true;
      try {
        surfaces = collect(); surfT = performance.now();
        await routeToElement({ getBoundingClientRect: () => r });
        const stillSel = () => !!selectionRect();
        quip(rand(['Ooh, what are we reading? 👀', 'Wait, let me read that too!', 'Fancy words! 🧐']), 2600, 'surprised');
        const end = Date.now() + 5000;
        while (Date.now() < end && stillSel() && !away) {
          lookOverride = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          body.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${Math.random() < 0.5 ? -9 : 9}deg)` }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' });
          await wait(900);
        }
      } finally { lookOverride = null; busy = false; }
    }, 500);
  });
  window.addEventListener('mascots:set', (e) => {
    if (e.detail) { wake(); setTimeout(() => say(["I'm back! 👋"], { priority: 3, force: true, emotion: 'happy', sound: 'poppyHi' }), 500); }
    else { clearTimeout(selT); root.classList.remove('is-talking'); }
  });

  /* ---------- pointer ---------- */
  window.addEventListener('pointermove', (e) => {
    cursor.x = e.clientX; cursor.y = e.clientY; cursor.has = true; cursor.lastMove = Date.now();
    lastActivity = cursor.lastMove;
    if (sleeping) wakeUp();
    wake();
  }, { passive: true });
  window.addEventListener('resize', () => {
    vw = innerWidth; vh = innerHeight;
    pos.x = clamp(pos.x, 0, vw - SIZE()); offX = stand && rectOf(stand) ? pos.x - rectOf(stand).left : offX; surfT = 0; render();
  });

  /* ---------- start (after the boot screen and the welcome card) ---------- */
  function bootBusy() {
    const b = $('#boot-screen');
    if (b) { const cs = getComputedStyle(b); if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05) return true; }
    return !!$('.welcome-overlay.is-visible');
  }
  function start() {
    started = true;
    spawn(vw * 0.62);
    root.classList.remove('is-away');
    let visits = 1;
    try { visits = (parseInt(localStorage.getItem('poppy_visits'), 10) || 0) + 1; localStorage.setItem('poppy_visits', String(visits)); } catch (e) {}
    const hr = new Date().getHours();
    const late = hr >= 23 || hr < 5;
    const lines = visits === 1
      ? ["Hii! I'm Poppy ♡", "Noemane's tiny sidekick.", "I'll keep an eye on things. 👀"]
      : late ? ['Welcome back! 🌙', 'Browsing this late? I respect it.']
      : ['Welcome back! 👀', `Visit number ${visits}. I'm keeping count.`];
    setTimeout(() => say(lines, { priority: 3, force: true, emotion: 'happy', sound: 'poppyHi' }), 700);
    lastActivity = Date.now();
  }
  let tries = 0;
  (function waitStart() {
    if (started) return;
    if (!bootBusy() || ++tries > 50) setTimeout(start, 900);
    else setTimeout(waitStart, 500);
  })();

  window.Poppy = {
    world: {
      surfaces: () => { if (performance.now() - surfT > 150) { surfaces = collect(); surfT = performance.now(); } return surfaces; },
      rect: (st) => rectOf(st), same: sameSurf,
      size: () => SIZE(), caseOpen: () => caseOpen(), caseWin: () => caseWin(),
      poppy: () => ({ x: midX(), stand, grounded, away, started, sleeping }),
      cursor: () => cursor,
      hold: holdAt, release: releaseHold, busy: () => busy || dragging || !!hold, setBusy: (b) => { busy = b; },
    },
    say, feel, visit: async (kind) => {
    while (busy) await wait(200);
    busy = true;
    try {
      surfaces = collect(); surfT = performance.now();
      const q = surfaces.find((x) => x.kind === kind); if (!q) return false;
      const fx = (q.left + q.right) / 2;
      if (!(await routeTo(q, fx))) await poof(q, fx);
      return true;
    } finally { busy = false; }
  } };
})();
