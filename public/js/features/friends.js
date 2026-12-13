/* Poppy's friends: a small family of cute, organic shapes that live on the desktop with her.
   Each has its own fixed colour (they ignore the colour wheel), walks and hops between windows, the dock and icons,
   gathers around Poppy, chats with her and with each other, says little things now and then, has a home you can change by dragging it, gets excited about case studies and squishes when you poke it. Purely visual, nothing is sent anywhere. */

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
    { id: 'boo', name: 'Boo', c1: '#FFFFFF', c2: '#BFCDEE', pitch: 0.8, scale: 1, eyeY: 42, ink: '#1B2340', sink: -16, fly: true,
      d: 'M16 92 L16 46 C16 22 31 6 50 6 C69 6 84 22 84 46 L84 92 L73 81 L62 92 L50 81 L38 92 L27 81Z' },
    { id: 'mochi', name: 'Mochi', c1: '#B6F5CF', c2: '#46C98A', pitch: 0.9, scale: 0.78, eyeY: 46,
      d: 'M50 8 C78 6 96 30 92 56 C88 82 68 94 46 92 C22 90 6 74 9 50 C12 26 28 10 50 8Z' },
    { id: 'pip', name: 'Pip', c1: '#FFD9A0', c2: '#FF9A3C', pitch: 1.25, scale: 0.7, eyeY: 62,
      d: 'M50 10 C58 10 64 16 70 26 L90 66 C96 78 90 90 76 90 L24 90 C10 90 4 78 10 66 L30 26 C36 16 42 10 50 10Z' },
    { id: 'dew', name: 'Dew', c1: '#DCCBFF', c2: '#9167F0', pitch: 1.05, scale: 0.74, eyeY: 62,
      d: 'M50 6 C58 24 86 44 86 64 C86 82 70 94 50 94 C30 94 14 82 14 64 C14 44 42 24 50 6Z' },
    { id: 'nimbus', name: 'Nimbus', c1: '#FFF2A8', c2: '#F6C83B', pitch: 1.4, scale: 0.8, eyeY: 58,
      d: 'M26 82 C8 82 4 58 24 54 C22 34 46 26 56 40 C68 28 92 40 84 60 C98 64 94 84 76 82Z' },
    { id: 'zorp', name: 'Zorp', alien: true, c1: '#EEFFB0', c2: '#8FD11E', pitch: 1.15, scale: 1, eyeY: 54, ink: '#0E1F10',
      d: 'M50 6 C80 6 96 28 90 52 C86 72 66 94 50 94 C34 94 14 72 10 52 C4 28 20 6 50 6Z' },
  ];
  const BUBBLES = ['💙', '!', '♪', '✨', '☺', '👻'];
  const HOME_PREF = { zorp: ['window', 'widget', 'dock'], boo: ['window', 'widget', 'dock'], mochi: ['widget', 'dock'], pip: ['dock', 'icon'], dew: ['icon', 'widget'], nimbus: ['window', 'widget', 'dock'] };
  // two sentences each, in their own voice
  const QUIPS = {
    zorp: ['Greetings, human. I come in peace, and also for snacks.', 'My ship is parked illegally. Please do not tell the dock.', 'On my planet everybody floats. Here you just click. Fascinating.', 'Take me to your leader. Oh, that is you? Hello!', 'Beep boop. That is alien for "nice portfolio".'],
    boo: ['Boo! ...Did I scare you? No? That is fine, I will keep practising.', 'I am not spooky, just shy and a little see-through.', 'Ghosts love dark mode. We feel very at home here.', 'I float, you scroll. We are basically the same.', 'Shh, the cursor is watching. Act natural.'],
    mochi: ['I could nap on this widget forever. It is so warm up here.', 'Do you think clouds taste like marshmallow? I vote yes.', 'Snack break soon? I always say yes to snack breaks.', 'Slow scrolling is the best scrolling. Take your time.', 'I love my squishy shape. It is great for naps.'],
    pip: ['Faster! Higher! Come on, jump with me.', 'I am a triangle with big plans. Watch me take over the dock.', 'Ooh, click something! I dare you.', 'I have so much energy today. Somebody give me a window to bounce on.', 'Pointy shapes get things done. Just saying.'],
    dew: ['Look at that spacing. Somebody really cared about the details.', 'Good design is quiet. Like a raindrop, really.', 'I like it when things line up. It makes me feel calm.', 'Noticing the small things is my favourite hobby. Try it with me.', 'Take a breath. The best ideas show up when you slow down.'],
    nimbus: ['I am basically a cloud with opinions. Mostly good ones.', 'Today feels like a good day for daydreaming. Join me?', 'Fun fact: I float, sort of. Nobody checks.', 'Everything looks nicer from up here. Even the dock.', 'I tell terrible jokes. Want to hear one? Too late.'],
  };
  const CONVOS = [
    { lines: [[0, '{b}, did you see that? The human just clicked something!'], [1, 'I did! I pretended not to look.'], [0, 'Very smooth. Ten out of ten.']] },
    { lines: [[0, 'Race you to the next window?'], [1, 'Last one there is a boring rectangle.'], [0, 'You are on! Three, two, one...']], then: 'race' },
    { lines: [[0, 'Do you think the human likes us?'], [1, 'They keep poking us, so definitely.'], [0, 'Aww. Poke accepted. 💙']] },
    { lines: [[0, 'I found the comfiest spot. Look!'], [1, 'Can I sit here too?'], [0, 'Always. Scoot over a little.']] },
    { lines: [[0, 'Pssst. The human is reading something.'], [1, 'Everybody act natural!'], [0, 'I am acting so natural right now.']] },
    { lines: [[0, 'I am bored. Should we dance?'], [1, 'Only if everyone joins.'], [0, 'Three, two, go!']], then: 'dance' },
    { lines: [[0, 'Which colour is best?'], [1, 'Mine, obviously. It never changes.'], [0, 'Same! The colour wheel cannot touch us. 😎']], noPoppy: true },
    { poppy: true, lines: [[0, 'Poppy, your colour changed again!'], [1, 'The wheel did it. I am a mood ring now.'], [0, 'We stay the same. Boring but stable.']] },
    { poppy: true, lines: [[0, 'Poppy, you flew again!'], [1, 'Floating is a skill, you know.'], [0, 'Teach me, please!']] },
    { poppy: true, lines: [[1, '{a}, are you being good?'], [0, 'Always. Mostly. Okay, a little.'], [1, 'That is all I ask. 💙']] },
  ];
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
      ${def.alien ? `<path d="M36 12 Q30 -2 22 -6 M64 12 Q70 -2 78 -6" stroke="${def.c2}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="21" cy="-7" r="5" fill="#FF7BD5"/><circle cx="79" cy="-7" r="5" fill="#FF7BD5"/>` : ''}
      <path d="${def.d}" fill="url(#${g})"/>
      <g class="pf-face" style="transform:translate(calc(var(--lx,0)*3px),calc(var(--ly,0)*2px))">
        ${def.alien ? `<g transform="rotate(-16 33 ${def.eyeY})"><ellipse class="pf-eye" cx="33" cy="${def.eyeY}" rx="11" ry="15" fill="#0E1F10"/></g><g transform="rotate(16 67 ${def.eyeY})"><ellipse class="pf-eye" cx="67" cy="${def.eyeY}" rx="11" ry="15" fill="#0E1F10"/></g><circle cx="30" cy="${def.eyeY - 6}" r="3" fill="#fff"/><circle cx="64" cy="${def.eyeY - 6}" r="3" fill="#fff"/>` : `<rect class="pf-eye" x="33" y="${def.eyeY - 7}" width="9" height="15" rx="4.5" fill="${def.ink || '#fff'}"/>
        <rect class="pf-eye" x="58" y="${def.eyeY - 7}" width="9" height="15" rx="4.5" fill="${def.ink || '#fff'}"/>`}
         <path class="pf-smile" d="M43 ${def.eyeY + (def.alien ? 22 : 14)} Q50 ${def.eyeY + (def.alien ? 28 : 20)} 57 ${def.eyeY + (def.alien ? 22 : 14)}" stroke="${def.ink || '#fff'}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="27" cy="${def.eyeY + 10}" rx="5" ry="3" fill="${def.ink ? '#FF9DB8' : '#fff'}" opacity="${def.ink ? .55 : .28}"/><ellipse cx="73" cy="${def.eyeY + 10}" rx="5" ry="3" fill="${def.ink ? '#FF9DB8' : '#fff'}" opacity="${def.ink ? .55 : .28}"/>
      </g></svg></span></button>`;
    layer.appendChild(el);
    const f = {
      def, el, btn: el.querySelector('.pf-btn'), body: el.querySelector('.pf-body'), bub: el.querySelector('.pf-bub'),
      x: 0, y: -200, stand: null, home: null, float: null, boarded: false, shrunk: false, talking: false, drag: false, lookAt: null, offX: 0, walkTo: null, speed: 0, busy: false, tween: null, hover: false, vx: 0, ready: false, size: 0,
    };
    f.btn.addEventListener('pointerenter', () => { f.hover = true; });
    f.btn.addEventListener('pointerleave', () => { f.hover = false; });
    f.btn.addEventListener('click', () => { if (!f.suppress) poke(f); });
    f.btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      f.pd = { x: e.clientX, y: e.clientY, moved: false };
      try { f.btn.setPointerCapture(e.pointerId); } catch (er) {}
    });
    f.btn.addEventListener('pointermove', (e) => {
      if (!f.pd) return;
      if (!f.pd.moved && Math.hypot(e.clientX - f.pd.x, e.clientY - f.pd.y) > 6) { f.pd.moved = true; startDrag(f); }
      if (f.drag) { f.tx = e.clientX - f.size / 2; f.ty = e.clientY - f.size * 0.4; }
    });
    const up = () => { const moved = f.pd && f.pd.moved; f.pd = null; if (moved) { f.suppress = true; setTimeout(() => { f.suppress = false; }, 80); endDrag(f); } };
    f.btn.addEventListener('pointerup', up);
    f.btn.addEventListener('pointercancel', up);
    friends.push(f);
    return f;
  }
  const sizeOf = () => { const w = W(); return w ? w.size() : (phone() ? 58 : 76); };

  let lastSpoke = 0;
  function bubble(f, t, ms = 1300) {
    f.bub.textContent = t; f.el.classList.add('is-talking');
    f.el.classList.toggle('is-below', f.y < 90);
    const bw = f.bub.offsetWidth, mid = f.x + f.size / 2;
    f.el.style.setProperty('--bs', clamp(mid - bw / 2, 8, innerWidth - bw - 8) - (mid - bw / 2) + 'px');
    clearTimeout(f.bt); f.bt = setTimeout(() => f.el.classList.remove('is-talking'), ms);
    lastSpoke = Date.now();
  }
  const talkMs = (t) => 1800 + t.length * 45;
  function happy(f, ms = 1400) {
    f.el.classList.add('is-happy'); clearTimeout(f.ht); f.ht = setTimeout(() => f.el.classList.remove('is-happy'), ms);
  }
  function squash(f, k = 1) {
    if (reduced || f.def.fly) return;
    f.body.animate([{ transform: 'scale(1,1)' }, { transform: `scale(${1 + 0.18 * k},${1 - 0.2 * k})`, offset: 0.3 }, { transform: `scale(${1 - 0.05 * k},${1 + 0.07 * k})`, offset: 0.65 }, { transform: 'scale(1,1)' }], { duration: 320, easing: 'ease-out' });
  }
  function poke(f) {
    wakeAll(true);
    const now = Date.now(); f.pk = (f.pk || []).filter((t) => now - t < 4000); f.pk.push(now);
    const n = f.pk.length;
    happy(f, 1500); squash(f, 1.4);
    snd('poppyBlip', f.def.pitch * 1.5); setTimeout(() => snd('poppyBlip', f.def.pitch * 2), 70);
    if (!reduced && f.stand && !f.tween) hopInPlace(f);
    if (n <= 1) bubble(f, rand(BUBBLES), 1100);
    else if (n === 2) bubble(f, rand(['Hehe! 😄', 'Boop received. 💙']), 1300);
    else if (n === 3) bubble(f, 'That tickles! 🤭', 1400);
    else if (n === 4) dizzy(f);
    else if (n === 5) bubble(f, 'Okay okay, one more and I am leaving... 👀', 1800);
    else { f.pk = []; sulk(f); }
  }
  function dizzy(f) {
    bubble(f, '✨ so dizzy... ✨', 2200);
    if (!reduced) f.body.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(720deg)' }], { duration: 1000, easing: 'ease-in-out' });
    snd('poppySurprised');
  }
  async function sulk(f) {                        // poked too much: storms off, another friend comes to cheer them up
    const w = W(); if (!w || reduced || !f.stand) return;
    f.talking = true; bubble(f, 'Hmph! I am leaving. 😤', 2200); snd('poppyAnnoyed');
    try {
      await wait(900);
      const list = surfaceList().filter((q) => !w.same(q, f.stand) && q.kind !== 'floor');
      const far = list.sort((a, b) => Math.abs(b.left - f.x) - Math.abs(a.left - f.x))[0];
      if (far) await hopTo(f, far, far.left + f.size + Math.random() * Math.max(1, far.right - far.left - f.size * 2));
      const pal = friends.filter((o) => o !== f && o.ready && o.stand && !o.talking && !o.drag)[0];
      if (pal && f.stand) {
        pal.talking = true;
        const st = surfaceList().find((q) => w.same(q, f.stand));
        if (st) await hopTo(pal, st, f.x + f.size / 2 + (Math.random() < 0.5 ? -1 : 1) * f.size * 0.95);
        pal.lookAt = { x: f.x + f.size / 2, y: f.y }; 
        bubble(pal, rand(["Aww, don't mind the human. 🫂", 'Hey, you ok? I brought hugs.']), 2600); await wait(2900);
        bubble(f, 'Okay... I feel better now. 💙', 2300); happy(f, 2200); snd('poppyHappy'); await wait(2400);
        pal.lookAt = null; pal.talking = false;
      }
    } finally { f.talking = false; }
  }
  function wakeAll(quiet) {
    const sl = friends.filter((f) => f.sleep); if (!sl.length) return;
    sl.forEach((f) => { f.sleep = false; f.talking = false; f.el.classList.remove('is-sleeping'); });
    if (!quiet || Math.random() < 0.5) { const f = rand(sl); bubble(f, rand(['Huh?! I was not sleeping!', 'Oh! You are back! 👀', '*yawn* ...hi.']), 2000); snd('poppyBlip', f.def.pitch * 1.6); if (!reduced) hopInPlace(f); }
  }

  /* ---------- dragging: pick one up and put it somewhere, that becomes its new home ---------- */
  function startDrag(f) {
    f.drag = true; f.tween = null; f.stand = null; f.walkTo = null; f.walkRes && f.walkRes(false); f.walkRes = null;
    f.tx = f.x; f.ty = f.y;
    f.el.classList.add('is-held'); f.el.style.zIndex = 5;
    snd('poppyBlip', f.def.pitch * 1.6);
    bubble(f, rand(['Whoa!', 'Wheee!', 'Ooh, up we go!']), 1400);
  }
  async function endDrag(f) {
    f.drag = false; f.hover = false; f.el.classList.remove('is-held'); f.el.style.zIndex = '';
    const list = surfaceList(), cx = f.x + f.size / 2, feet = f.y + f.size;
    let to = list.filter((q) => cx > q.left + 4 && cx < q.right - 4 && q.top >= feet - 24).sort((a, b) => a.top - b.top)[0];
    if (!to) to = list.find((q) => q.kind === 'floor');
    if (!to) return;
    const ok = await hopTo(f, to, cx, { arc: 22 });
    if (ok && f.stand) {
      f.home = { el: f.stand.el, kind: f.stand.kind };
      happy(f, 1800); snd('poppyHappy');
      bubble(f, rand(['Home sweet home! 🏠', 'I love it here! 💙', 'New spot unlocked! ✨']), 2200);
    }
  }

  /* ---------- movement ---------- */
  const surfaceList = () => {
    const w = W(); if (!w) return [];
    return w.surfaces().filter((s) => s.kind !== 'dockin');
  };
  const rectOf = (st) => { const w = W(); return w ? w.rect(st) : null; };

  function place(f) {
    const r = rectOf(f.stand); if (!r) return false;
    f.x = r.left + f.offX; f.y = r.top - f.size + FEET + (f.def.sink || 0);
    return true;
  }
  function render(f) {
    f.el.style.transform = `translate3d(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px, 0)`;
  }

  // hop along an arc to a spot on a surface
  function hopTo(f, surf, landC, opts = {}) {
    return new Promise((res) => {
      const st = { el: surf.el, kind: surf.kind };
      const r0 = rectOf(st); if (!r0) return res(false);
      const half = f.size / 2;
      const fx = clamp(landC, r0.left + half, r0.right - half) - r0.left;
      if (f.tween) f.tween.res(false);
      f.tween = { st, fx, t: 0, x0: f.x, y0: f.y, res, dur: 0, arc: 0 };
      const tx = r0.left + fx - half, ty = r0.top - f.size + FEET + (f.def.sink || 0);
      const dist = Math.hypot(tx - f.x, ty - f.y);
      f.tween.dur = clamp(dist / 700, 0.5, 1.1) * (f.def.fly ? 1.5 : 1);
      f.tween.arc = opts.arc != null ? opts.arc : clamp(60 + dist * 0.15, 60, 150) * (f.def.fly ? 0.45 : 1);
      f.stand = null; snd('poppyBlip', f.def.pitch * 1.1);
    });
  }
  function hopInPlace(f) {
    const st = f.stand, r = rectOf(st); if (!r) return;
    if (f.tween) return;
    f.tween = { st, fx: f.x + f.size / 2 - r.left, t: 0, x0: f.x, y0: f.y, res: () => {}, dur: 0.45, arc: 34 };
    f.stand = null;
  }
  function stepTween(f, dt) {
    const t = f.tween, r = rectOf(t.st);
    if (!r) { f.tween = null; t.res(false); f.stand = null; return; }
    t.t = Math.min(1, t.t + dt / t.dur);
    const e = t.t < 0.5 ? 2 * t.t * t.t : 1 - Math.pow(-2 * t.t + 2, 2) / 2;
    const tx = r.left + t.fx - f.size / 2, ty = r.top - f.size + FEET + (f.def.sink || 0);
    f.x = t.x0 + (tx - t.x0) * t.t;
    f.y = t.y0 + (ty - t.y0) * e - Math.sin(Math.PI * t.t) * t.arc;
    if (t.t >= 1) {
      f.stand = t.st; f.offX = tx - r.left; f.x = tx; f.y = ty; f.tween = null;
      squash(f); if (!f.def.fly) snd('poppyLand');
      t.res(true);
    }
  }

  let last = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.033, (ts - last) / 1000 || 0.016); last = ts;
    const w = W(); if (!w) return;
    const P = w.poppy();
    const show = P.started && !P.away && !document.hidden && document.documentElement.dataset.mascots !== 'off';
    layer.classList.toggle('is-off', !show);
    if (!show) return;
    const cur = w.cursor();
    for (const f of friends) {
      if (!f.ready) continue;
      const sz = w.size(); if (sz !== f.size) { f.size = sz; f.el.style.setProperty('--sz', sz + 'px'); }
      if (f.float) {
        const k = Math.min(1, dt * 7), px = f.x;
        f.x += (f.float.x - f.x) * k; f.y += (f.float.y + Math.sin(ts / 400 + f.def.pitch * 5) * 5 - f.y) * k;
        f.el.style.setProperty('--tilt', clamp((f.x - px) * 1.2, -14, 14).toFixed(1) + 'deg');
      } else if (f.drag) {
        const px = f.x; f.x += (f.tx - f.x) * 0.38; f.y += (f.ty - f.y) * 0.38;
        f.el.style.setProperty('--tilt', clamp((f.x - px) * 1.4, -22, 22).toFixed(1) + 'deg');
      } else if (f.tween) stepTween(f, dt);
      else if (f.stand) {
        const r = rectOf(f.stand);
        if (!r) { f.stand = null; fall(f); }
        else {
          if (f.walkTo != null && !f.hover) {
            const d = f.walkTo - (f.x + f.size / 2), sx = Math.sign(d) * Math.min(Math.abs(d), f.speed * dt);
            f.offX += sx; f.vx = sx / dt;
            if (Math.abs(d) < 2) { f.walkTo = null; f.vx = 0; if (f.walkRes) { const q = f.walkRes; f.walkRes = null; q(true); } }
          } else f.vx = 0;
          f.x = r.left + f.offX; f.y = r.top - f.size + FEET + (f.def.sink || 0);
          const c = f.x + f.size / 2;
          if (c < r.left - 8 || c > r.right + 8) { f.stand = null; fall(f); }
        }
      }
      if (!f.stand && !f.tween && !f.drag && !f.float && !f.boarded && ts - (f.fallT || 0) > 600) { f.fallT = ts; fall(f); }
      f.el.classList.toggle('is-floating', !!f.float);
      f.el.classList.toggle('is-standing', !!f.stand && !f.tween && !f.drag && !f.float);
      f.el.classList.toggle('is-walking', !!f.stand && Math.abs(f.vx) > 8 && !f.drag);
      const look = f.lookAt || (cur.has ? cur : null), mx = f.x + f.size / 2, my = f.y + f.size / 2;
      f.el.style.setProperty('--lx', clamp((f.vx && !f.lookAt ? Math.sign(f.vx) * 400 : (look ? look.x - mx : 0)) / 300, -1, 1).toFixed(2));
      f.el.style.setProperty('--ly', look ? clamp((look.y - my) / 300, -1, 1).toFixed(2) : 0);
      render(f);
    }
    if (ufo) stepUfo(ts, dt);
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
      await wait(700 + Math.random() * 1700);
      const w = W(); if (!w || f.tween || !f.stand || f.hover || f.drag || f.talking || f.sleep || document.hidden) continue;
      const P = w.poppy(); if (!P.started || P.away || document.documentElement.dataset.mascots === 'off') continue;
      if (reduced) continue;
      try { await Promise.race([act(f, w, P), wait(9000)]); } catch (e) {}
      f.walkTo = null;
    }
  }
  async function act(f, w, P) {
    const list = surfaceList();
    const r = Math.random();
    if (f.def.alien && ufo && !ufoBusy && !w.caseOpen()) { const q = Math.random(); if (q < 0.15) return ufoTrip(f); if (q < 0.23) return abduct(f); }
    if (f.home && !w.same(f.stand, f.home) && Math.random() < 0.35) {          // drift back to their own spot
      const hs = list.find((q) => w.same(q, f.home));
      if (hs) { await hopTo(f, hs, hs.left + f.size + Math.random() * Math.max(1, hs.right - hs.left - f.size * 2)); return; }
    }
    if (w.caseOpen() && r < 0.55) {
      const cw = w.caseWin(), s = list.find((q) => q.el === cw);
      if (s) {
        if (!w.same(f.stand, s)) await hopTo(f, s, s.left + 40 + Math.random() * (s.right - s.left - 80));
        happy(f, 2000); for (let k = 0; k < 2; k++) { hopInPlace(f); await wait(500); } return;
      }
    }
    if (r < 0.3) {
      const rr = rectOf(f.stand); if (!rr) return;
      await walk(f, rr.left + f.size / 2 + Math.random() * (rr.right - rr.left - f.size), 45 + Math.random() * 35);
    } else if (r < 0.5 && P.stand && P.grounded) {                       // gather round Poppy
      const ps = list.find((q) => w.same(q, P.stand));
      if (ps) {
        const side = Math.random() < 0.5 ? -1 : 1;
        if (!w.same(f.stand, ps)) await hopTo(f, ps, P.x + side * (60 + Math.random() * 50));
        else await walk(f, P.x + side * (60 + Math.random() * 40), 70);
        happy(f, 1200); bubble(f, rand(BUBBLES));
      }
    } else if (r < 0.75) {
      const others = list.filter((q) => !w.same(q, f.stand) && q.kind !== 'floor');
      if (others.length) { const s = rand(others); await hopTo(f, s, s.left + f.size + Math.random() * Math.max(1, s.right - s.left - f.size * 2)); }
    } else if (r < 0.9) {
      happy(f, 1800);
      for (let k = 0; k < 4; k++) { f.body.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${k % 2 ? 10 : -10}deg) translateY(-6px)` }, { transform: 'rotate(0)' }], { duration: 280, easing: 'ease-in-out' }); snd('poppyBlip', f.def.pitch * (1 + k * 0.12)); await wait(280); }
    } else { bubble(f, rand(BUBBLES), 1200); hopInPlace(f); await wait(500); }
  }

  /* ---------- selecting text: they float up and circle slowly round the selected area ---------- */
  let lastSel = 0, selT = 0, gathering = false;
  const selRect = () => {
    const sel = getSelection();
    if (!sel || sel.isCollapsed || sel.toString().trim().length < 3 || !sel.rangeCount) return null;
    const r = sel.getRangeAt(0).getBoundingClientRect();
    return r.width && r.bottom > 40 && r.top < innerHeight - 40 ? r : null;
  };
  document.addEventListener('selectionchange', () => {
    clearTimeout(selT);
    selT = setTimeout(async () => {
      const w = W(), r0 = selRect();
      if (!w || !r0 || gathering || convoOn || reduced || document.documentElement.dataset.mascots === 'off' || Date.now() - lastSel < 15000) return;
      const P = w.poppy(); if (!P.started || P.away) return;
      const crew = friends.filter((f) => f.ready && !f.drag && !f.boarded);
      if (!crew.length) return;
      lastSel = Date.now(); gathering = true;
      crew.forEach((f) => { f.talking = true; f.hover = false; if (f.tween) { f.tween.res(false); f.tween = null; } f.stand = null; f.walkTo = null; });
      const withPoppy = P.grounded || P.stand;
      const n = crew.length + (withPoppy ? 1 : 0), t0 = performance.now();
      try {
        const spoke = rand(crew); happy(spoke, 1800); bubble(spoke, rand(['Ooh, what does it say? 👀', 'Reading time! 🧐', 'Wait, I want to read that too!']), 2600);
        while (performance.now() - t0 < 12000) {
          const r = selRect(); if (!r) break;
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2, S = crew[0].size;
          const rx = Math.max(r.width / 2 + S * 0.9, S * 1.5), ry = Math.max(r.height / 2 + S * 0.9, S * 1.1);
          const ang = ((performance.now() - t0) / 1000) * 0.55;       // slow orbit
          const spot = (i) => {
            const a = ang + (i / n) * Math.PI * 2;
            return { x: clamp(cx + Math.cos(a) * rx, S / 2, innerWidth - S / 2), y: clamp(cy + Math.sin(a) * ry, 30 + S / 2, innerHeight - S / 2 - 8) };
          };
          crew.forEach((f, i) => { const q = spot(i); f.float = { x: q.x - f.size / 2, y: q.y - f.size / 2 }; f.lookAt = { x: cx, y: cy }; });
          if (withPoppy) { const q = spot(crew.length); w.hold(q.x, q.y, cx, cy); }
          await wait(80);
        }
      } catch (e) {} finally {
        crew.forEach((f) => { f.float = null; f.lookAt = null; f.talking = false; });
        try { w.release(); } catch (e) {}
        gathering = false;
      }
    }, 600);
  });
  window.addEventListener('mascots:set', (e) => { if (!e.detail) friends.forEach((f) => { f.el.classList.remove('is-talking'); }); });

  /* ---------- Zorp's aircraft: he parks it, flies it around, and sometimes abducts a friend (and brings them back) ---------- */
  let ufo = null, ufoBusy = false;
  function buildUfo() {
    const el = document.createElement('div');
    el.className = 'pf-ufo';
    const lights = [[16, 45], [37, 51], [60, 53], [83, 51], [104, 45]].map(([x, y], i) => `<circle class="ufo-light" style="animation-delay:${i * 0.18}s" cx="${x}" cy="${y}" r="3.2"/>`).join('');
    el.innerHTML = `<span class="pf-bub"></span><div class="pf-beam"></div>
      <svg class="pf-ufo-svg" viewBox="0 0 120 64" aria-hidden="true">
        <defs>
          <linearGradient id="ufoBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1F5FF"/><stop offset=".5" stop-color="#A9B8D4"/><stop offset="1" stop-color="#5A6A8E"/></linearGradient>
          <radialGradient id="ufoDome" cx="35%" cy="25%" r="85%"><stop offset="0" stop-color="rgba(255,255,255,.85)"/><stop offset=".45" stop-color="rgba(160,230,255,.4)"/><stop offset="1" stop-color="rgba(110,190,235,.35)"/></radialGradient>
        </defs>
        <g class="ufo-pilot"><circle cx="60" cy="27" r="11" fill="#C8F05A"/><g transform="rotate(-16 54 27)"><ellipse cx="54" cy="27" rx="3.4" ry="4.8" fill="#0E1F10"/></g><g transform="rotate(16 66 27)"><ellipse cx="66" cy="27" rx="3.4" ry="4.8" fill="#0E1F10"/></g></g>
        <path d="M33 40 C33 4 87 4 87 40Z" fill="url(#ufoDome)" stroke="rgba(255,255,255,.7)" stroke-width="1.3"/>
        <ellipse cx="60" cy="44" rx="57" ry="14" fill="url(#ufoBody)"/>
        <ellipse cx="60" cy="49" rx="32" ry="8" fill="#3D4B6E"/>
        ${lights}
      </svg>`;
    layer.appendChild(el);
    const u = { el, bub: el.querySelector('.pf-bub'), beam: el.querySelector('.pf-beam'), x: -200, y: -200, w: 100, h: 54, stand: null, offX: 0, tween: null, cargo: null, tilt: 0 };
    el.querySelector('.pf-ufo-svg').addEventListener('click', () => {
      snd('poppyUfo'); el.classList.add('is-flash'); setTimeout(() => el.classList.remove('is-flash'), 900);
      const z = friends.find((f) => f.def.alien);
      if (z && z.stand && !z.talking) { happy(z, 1500); bubble(z, rand(['Hey! That is my ship! 🛸', 'Careful, it is very fragile.', 'Beep beep! Vroom vroom.']), 2400); }
    });
    return u;
  }
  const ufoSay = (t, ms = 2200) => { ufo.bub.textContent = t; ufo.el.classList.add('is-talking'); clearTimeout(ufo.bt); ufo.bt = setTimeout(() => ufo.el.classList.remove('is-talking'), ms); lastSpoke = Date.now(); };
  const ufoBeam = (on, len) => { if (len != null) ufo.el.style.setProperty('--beam', Math.max(30, len) + 'px'); ufo.el.classList.toggle('is-beam', on); if (on) snd('poppyBeam'); };

  function ufoGlide(target) {                         // target: { surf, x } to land on a surface, or { x, y } to hover at a spot
    return new Promise((res) => {
      if (ufo.tween) ufo.tween.res(false);
      const st = target.surf ? { el: target.surf.el, kind: target.surf.kind } : null;
      const r0 = st ? rectOf(st) : null; if (st && !r0) return res(false);
      const fx = st ? clamp(target.x, r0.left + ufo.w / 2, r0.right - ufo.w / 2) - r0.left : 0;
      const tx = st ? r0.left + fx - ufo.w / 2 : target.x, ty = st ? r0.top - ufo.h + 10 - 7 : target.y;
      const dist = Math.hypot(tx - ufo.x, ty - ufo.y);
      ufo.tween = { st, fx, tx, ty, x0: ufo.x, y0: ufo.y, t: 0, dur: clamp(dist / 450, 0.9, 2.2), arc: clamp(30 + dist * 0.08, 30, 110), res };
      ufo.stand = null; snd('poppyUfo');
    });
  }
  function ufoParkSomewhere(avoid) {
    const list = surfaceList().filter((q) => q.kind !== 'floor' && q.kind !== 'text' && !(avoid && W().same(q, avoid)));
    const q = rand(list.length ? list : surfaceList());
    return q ? ufoGlide({ surf: q, x: q.left + ufo.w + Math.random() * Math.max(1, q.right - q.left - ufo.w * 2) }) : Promise.resolve(false);
  }
  function stepUfo(ts, dt) {
    const w = W(), sz = w.size(); ufo.w = sz * 1.6; ufo.h = ufo.w * 0.53;
    ufo.el.style.setProperty('--uw', ufo.w + 'px');
    let tilt = 0;
    if (ufo.tween) {
      const t = ufo.tween, r = t.st ? rectOf(t.st) : null;
      if (t.st && !r) { ufo.tween = null; t.res(false); return; }
      t.t = Math.min(1, t.t + dt / t.dur);
      const e = t.t < 0.5 ? 2 * t.t * t.t : 1 - Math.pow(-2 * t.t + 2, 2) / 2;
      const tx = t.st ? r.left + t.fx - ufo.w / 2 : t.tx, ty = t.st ? r.top - ufo.h + 10 - 7 : t.ty;
      const px = ufo.x;
      ufo.x = t.x0 + (tx - t.x0) * e; ufo.y = t.y0 + (ty - t.y0) * e - Math.sin(Math.PI * t.t) * t.arc;
      tilt = clamp((ufo.x - px) * 2.2, -16, 16);
      if (t.t >= 1) { ufo.tween = null; if (t.st) { ufo.stand = t.st; ufo.offX = tx - r.left; } t.res(true); }
    } else if (ufo.stand) {
      const r = rectOf(ufo.stand);
      if (!r) { ufo.stand = null; ufoParkSomewhere(); }
      else { ufo.x = r.left + ufo.offX; ufo.y = r.top - ufo.h + 10 - 7 - Math.sin(ts / 520) * 3; }
    } else if (!ufo.tween && ufo.y > -100 && !ufoBusy) { ufoParkSomewhere(); }
    ufo.tilt += (tilt - ufo.tilt) * Math.min(1, dt * 8);
    if (ufo.cargo) { ufo.cargo.x = ufo.x + ufo.w / 2 - ufo.cargo.size / 2; ufo.cargo.y = ufo.y + ufo.h * 0.55 - ufo.cargo.size / 2; }
    ufo.el.style.transform = `translate3d(${ufo.x.toFixed(1)}px, ${ufo.y.toFixed(1)}px, 0) rotate(${ufo.tilt.toFixed(1)}deg)`;
  }

  async function board(f) {                           // walk to the ship and climb in
    const w = W(), S = ufo.stand; if (!S) return false;
    const surf = surfaceList().find((q) => w.same(q, S)); if (!surf) return false;
    const cx = () => ufo.x + ufo.w / 2;
    if (!w.same(f.stand, S)) await hopTo(f, surf, cx() - f.size);
    if (!f.stand) return false;
    await walk(f, cx(), 80, 4000);
    bubble(f, rand(['Beam me up! 🛸', 'To the ship!', 'Engines on!']), 1500); await wait(500);
    f.boarded = true; f.stand = null; f.walkTo = null; f.el.classList.add('is-boarded'); ufo.el.classList.add('has-pilot');
    snd('poppyBlip', f.def.pitch * 1.8);
    return true;
  }
  async function unboard(f) {                         // climb out next to the parked ship
    const S = ufo.stand, r = S && rectOf(S); if (!r) { f.boarded = false; f.el.classList.remove('is-boarded'); ufo.el.classList.remove('has-pilot'); return; }
    const side = Math.random() < 0.5 ? -1 : 1;
    f.x = clamp(ufo.x + ufo.w / 2 + side * ufo.w * 0.62 - f.size / 2, r.left, r.right - f.size);
    f.y = r.top - f.size + FEET + (f.def.sink || 0);
    f.stand = { el: S.el, kind: S.kind }; f.offX = f.x - r.left; f.boarded = false;
    f.el.classList.remove('is-boarded'); ufo.el.classList.remove('has-pilot');
    squash(f); happy(f, 1500); snd('poppyHappy');
  }
  async function ufoTrip(f) {
    if (!ufo || ufoBusy || !f.stand) return;
    ufoBusy = true; f.talking = true;
    try {
      if (!(await board(f))) return;
      ufoSay('Beam me up! 🛸', 1800);
      await wait(400);
      await ufoParkSomewhere(ufo.stand);
      ufoSay(rand(['We have landed!', 'Parking... badly. 🅿️', 'Smooth landing. Mostly.']), 2000);
      await wait(700);
      await unboard(f);
    } catch (e) {} finally { if (f.boarded) await unboard(f); f.talking = false; ufoBusy = false; }
  }
  async function abduct(f) {
    if (!ufo || ufoBusy || !f.stand) return;
    const w = W(), victims = free().filter((v) => v !== f && !v.def.alien && !v.hover);
    if (!victims.length) return;
    const v = rand(victims);
    ufoBusy = true; f.talking = true; v.talking = true;
    try {
      if (!(await board(f))) return;
      ufoSay('Initiating snack collection... 👽', 2300);
      await wait(800);
      await ufoGlide({ x: v.x + v.size / 2 - ufo.w / 2, y: Math.max(40, v.y - ufo.h - 70) });
      if (v.tween) { v.tween.res(false); v.tween = null; } v.walkTo = null; v.stand = null; v.hover = false;
      ufoBeam(true, v.y + v.size * 0.7 - (ufo.y + ufo.h * 0.8));
      bubble(v, 'Wait, what?! 😳', 1500);
      v.el.classList.add('is-abducted');
      v.float = { x: ufo.x + ufo.w / 2 - v.size / 2, y: ufo.y + ufo.h * 0.55 - v.size / 2 };
      await wait(1900);
      v.float = null; v.boarded = true; ufo.cargo = v;
      ufoBeam(false);
      ufoSay('Got one! 😈', 1800);
      await wait(600);
      await ufoParkSomewhere(ufo.stand);
      // let them go again, with the beam
      ufoBeam(true, 120);
      ufo.cargo = null; v.boarded = false;
      v.x = ufo.x + ufo.w / 2 - v.size / 2; v.y = ufo.y + ufo.h * 0.6;
      v.el.classList.remove('is-abducted');
      await wait(300);
      happy(v, 2400); bubble(v, rand(['I was abducted! 👽 They have snacks.', 'Never again! ...okay, maybe once more.', 'Aliens are weirdly nice.']), 3200);
      await wait(1200); ufoBeam(false);
      ufoSay('Sorry! Thank you for your cooperation. 🙏', 2400);
      await wait(900);
      await unboard(f);
    } catch (e) {} finally {
      ufo.cargo = null; ufoBeam(false);
      v.boarded = false; v.float = null; v.talking = false; v.el.classList.remove('is-abducted');
      if (f.boarded) await unboard(f);
      f.talking = false; ufoBusy = false;
    }
  }

  /* ---------- reacting to you: shy when you stare, dodge when you rush, sleep when you leave, peek when you type ---------- */
  const FR = { act: Date.now(), x: 0, y: 0, t: 0, speed: 0, keys: [], wheel: [] };
  const cdOk = (o, key, ms) => { o.cd = o.cd || {}; if (Date.now() - (o.cd[key] || 0) < ms) return false; o.cd[key] = Date.now(); return true; };
  const GL = { cd: {} };
  const free = () => friends.filter((f) => f.ready && f.stand && !f.tween && !f.drag && !f.talking && !f.sleep && !f.float);
  const mascotsOn = () => document.documentElement.dataset.mascots !== 'off';
  const saySome = (list, texts, ms = 2200) => { const f = rand(list); if (!f) return null; happy(f, 1500); bubble(f, rand(texts), ms); snd('poppyBlip', f.def.pitch * 1.5); return f; };

  document.addEventListener('pointermove', (e) => {
    const now = performance.now(), dt = Math.max(1, now - FR.t);
    FR.speed = Math.hypot(e.clientX - FR.x, e.clientY - FR.y) / dt * 1000; FR.x = e.clientX; FR.y = e.clientY; FR.t = now;
    FR.act = Date.now(); wakeAll(true);
  }, { passive: true });
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { FR.act = Date.now(); wakeAll(true); }, true));

  // staring contest / rushing past
  setInterval(() => {
    const w = W(); if (!w || !mascotsOn() || reduced || document.hidden) return;
    for (const f of friends) {
      if (!f.ready || f.drag || f.float || f.sleep || !f.stand) continue;
      const mx = f.x + f.size / 2, my = f.y + f.size / 2, d = Math.hypot(FR.x - mx, FR.y - my);
      if (f.hover && !f.talking) {
        f.hoverFor = (f.hoverFor || 0) + 0.4;
        if (f.hoverFor > 1.6 && cdOk(f, 'shy', 25000)) {
          f.el.classList.add('is-shy'); setTimeout(() => f.el.classList.remove('is-shy'), 3000);
          bubble(f, rand(['Hehe, hi! 🙈', 'Staring contest? You win.', 'You can click me, I do not bite.']), 2400); snd('poppyBlip', f.def.pitch * 1.7);
        }
      } else f.hoverFor = 0;
      if (!f.hover && !f.talking && !f.tween && FR.speed > 1700 && d < f.size * 1.7 && cdOk(f, 'dodge', 12000)) {
        bubble(f, rand(['Whoa, too fast! 💨', 'Zoom! Did you see that?', 'Hey! Watch the cursor!']), 1800); hopInPlace(f); snd('poppySurprised');
      }
    }
  }, 400);

  // they fall asleep when you go quiet, one by one
  setInterval(() => {
    if (!mascotsOn() || reduced || document.hidden || dockBusy || convoOn || gathering) return;
    if (Date.now() - FR.act < 32000) return;
    const f = free()[0]; if (!f) return;
    f.sleep = true; f.talking = true; f.el.classList.add('is-sleeping');
    bubble(f, '💤 z z z', 2600);
  }, 3500);
  setInterval(() => { friends.forEach((f) => { if (f.sleep) bubble(f, rand(['z z z', '💤', 'mmh... snack...']), 2200); }); }, 5000);

  // peeking when you type
  document.addEventListener('keydown', (e) => {
    const el = e.target; if (!el || !(el.matches && el.matches('input, textarea, [contenteditable="true"]'))) return;
    const now = Date.now(); FR.keys = FR.keys.filter((t) => now - t < 6000); FR.keys.push(now);
    if (FR.keys.length < 12 || !cdOk(GL, 'type', 60000)) return;
    const w = W(), f = free()[0]; if (!w || !f || !mascotsOn() || reduced) return;
    const r = el.getBoundingClientRect(); f.talking = true;
    (async () => {
      try {
        const list = surfaceList(); let best = null, bd = 1e9;
        for (const q of list) { const d = Math.hypot(clamp(r.left + r.width / 2, q.left, q.right) - (r.left + r.width / 2), q.top - r.top) + (q.kind === 'floor' ? 200 : 0); if (d < bd) { bd = d; best = q; } }
        if (best) await hopTo(f, best, r.left + r.width / 2 + f.size);
        f.lookAt = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        bubble(f, rand(['Psst, what are you writing? 👀', 'Typing so fast! ⌨️', 'Is that a secret? I am not reading. (I am reading.)']), 3200);
        await wait(5000);
      } catch (er) {} finally { f.lookAt = null; f.talking = false; }
    })();
  }, true);

  // lots of scrolling makes them dizzy
  document.addEventListener('wheel', () => {
    const now = Date.now(); FR.wheel = FR.wheel.filter((t) => now - t < 2000); FR.wheel.push(now);
    if (FR.wheel.length > 28 && cdOk(GL, 'scroll', 30000)) { const f = free()[0]; if (f) { dizzy(f); bubble(f, 'Weee! So much scrolling! 🌀', 2400); } }
  }, { passive: true });

  // toggles and big changes
  document.addEventListener('click', (e) => {
    const t = e.target; if (!t || !t.closest || !mascotsOn()) return;
    if (t.closest('#gravity-toggle') && cdOk(GL, 'grav', 6000)) { friends.forEach((f, i) => setTimeout(() => { if (f.ready && !f.drag) { bubble(f, rand(['Whoa, gravity?!', 'Hold on to something!', 'Everything is falling!']), 2000); if (!reduced && f.stand && !f.tween) hopInPlace(f); } }, i * 250)); }
    else if (t.closest('#sound-toggle') && cdOk(GL, 'snd', 5000)) saySome(free(), ['Ooh, the sound switch! 🎚️', 'Shh... or was it "yay"? 🔊']);
    else if (t.closest('#trash-dock') && cdOk(GL, 'trash', 8000)) saySome(free(), ['The trash! Please do not throw me in. 🥺', 'Ew, what is in there?']);
    else if (t.closest('.menu-search-btn') && cdOk(GL, 'search', 8000)) saySome(free(), ['Searching for something? I can help look! 🔍']);
    else if (!t.closest('.os-window, .dock, .ios-dock, .widget, .desktop-icon, .menu-bar, .pf-friend, .poppy, .ctx-menu, .ml-overlay, .ios-shell, [data-open]') && cdOk(GL, 'call', 7000)) callOver(e.clientX, e.clientY);
  });
  new MutationObserver(() => { if (mascotsOn() && cdOk(GL, 'tint', 20000)) saySome(free(), ['Ooh, pretty colours! I stay the same though. 😎', 'Colour party! Mine never change. 💅']); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tint'] });
  window.addEventListener('wallpaper:set', () => { if (mascotsOn() && cdOk(GL, 'wall', 10000)) setTimeout(() => saySome(free(), ['New wallpaper! Very fancy. ✨', 'Ooh, the room changed!']), 900); });
  document.querySelectorAll('.os-window').forEach((win) => {
    let was = win.classList.contains('is-visible');
    new MutationObserver(() => {
      const now = win.classList.contains('is-visible');
      if (was && !now && mascotsOn() && cdOk(GL, 'close', 9000)) saySome(free(), ['Bye bye, window! 👋', 'Closed it! Tidy human.', 'Oh no, it is gone... 🥲']);
      was = now;
    }).observe(win, { attributes: true, attributeFilter: ['class'] });
  });

  // click the empty desktop: the nearest friend runs over, "you rang?"
  async function callOver(x, y) {
    const w = W(), cand = free(); if (!w || !cand.length || reduced) return;
    const f = cand.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    f.talking = true;
    try {
      const list = surfaceList();
      const under = list.filter((q) => x > q.left + 4 && x < q.right - 4 && q.top >= y - 40).sort((a, b) => a.top - b.top)[0] || list.find((q) => q.kind === 'floor');
      if (under) await hopTo(f, under, x);
      f.lookAt = { x, y };
      bubble(f, rand(['You rang? 🛎️', 'Yes?! I am here! 🙋', 'Did you call me?']), 2400); happy(f, 2000); snd('poppyHi');
      await wait(2000);
    } catch (er) {} finally { f.lookAt = null; f.talking = false; }
  }

  /* ---------- the crazy one: everybody agrees to pick up the dock, fly around with it, then put it back ---------- */
  let dockBusy = false;
  async function dockFly() {
    const w = W(); if (!w || dockBusy || convoOn || gathering || reduced) return false;
    const P = w.poppy();
    if (!P.started || P.away || P.sleeping || document.documentElement.dataset.mascots === 'off') return false;
    dockBusy = true;                                           // claim it while we wait for Poppy to finish what she is doing
    for (let i = 0; w.busy() && i < 100; i++) await wait(200);
    if (w.busy()) { dockBusy = false; return false; }
    const dock = document.querySelector('.dock') || document.querySelector('.ios-dock');
    if (!dock) { dockBusy = false; return false; }
    const crew = friends.filter((f) => f.ready && !f.drag && !f.boarded);
    if (crew.length < 2) { dockBusy = false; return false; }
    const a = rand(crew), b = rand(crew.filter((c) => c !== a));
    dockBusy = true; convoOn = true; w.setBusy(true);
    crew.forEach((f) => { f.talking = true; f.hover = false; if (f.tween) { f.tween.res(false); f.tween = null; } f.stand = null; f.walkTo = null; });
    const says = (f, t, ms) => { happy(f, 1500); snd('poppyBlip', f.def.pitch * 1.4); bubble(f, t, ms || talkMs(t)); return wait((ms || talkMs(t)) + 200); };
    try {
      // 1. the plan
      await says(a, 'Psst... want to do something crazy?');
      await says(b, 'Always! What is it?');
      await says(a, "Let's fly with the dock! 🚀");
      await Promise.resolve(window.Poppy.say(['Okay okay, but gently! Grab it together.'], { priority: 3, force: true, emotion: 'happy', sound: 'poppyHi' }));
      await wait(700);
      crew.forEach((f) => bubble(f, rand(['Yay!', 'Me too!', 'I am in! 🙌']), 1600));
      await wait(1000);

      // 2. everybody floats over and takes hold of the dock
      const n = crew.length + 1, t0 = performance.now();
      const S = () => crew[0].size;
      let phase = 'grab', pt = performance.now(), lifted = false;
      const base = dock.getBoundingClientRect();
      const dockW = base.width, A = Math.max(0, Math.min(innerWidth * 0.3, (innerWidth - dockW) / 2 - 12));
      const rise = Math.min(innerHeight * 0.48, 380);
      let lastDx = 0;
      dock.style.zIndex = 5480;
      const setDock = (dx, dy, rot) => { dock.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; dock.style.rotate = `${rot.toFixed(2)}deg`; };
      const place = () => {
        const r = dock.getBoundingClientRect(), s = S();
        const gap = Math.min(s * 0.95, (r.width - s * 0.6) / Math.max(1, n - 1));
        const all = [...crew, 'poppy'];
        all.forEach((who, i) => {
          const x = r.left + r.width / 2 + (i - (n - 1) / 2) * gap, y = r.top - s * 0.42 - (i % 2) * 8;
          if (who === 'poppy') w.hold(x, y + s * 0.0, x, r.top);
          else { who.float = { x: x - who.size / 2, y: y - who.size / 2 }; who.lookAt = { x, y: r.top + 60 }; }
        });
      };
      const quips = ['Wheee! 🚀', 'Higher!', 'Do not drop it!', 'Left! No, right!', 'Fastest dock ever!', 'I can see my house! 🏠', 'Hold on tight!'];
      let nextQuip = 0;
      const total = 12;
      const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      const backOut = (t) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
      await new Promise((resolve) => {
        const tick = () => {
          const t = (performance.now() - t0) / 1000;
          if (t > total || document.documentElement.dataset.mascots === 'off') return resolve();
          let dx = 0, dy = 0;
          if (t < 1.4) { dx = 0; dy = 0; }                                         // gathering round the dock
          else if (t < 2.8) { if (!lifted) { lifted = true; snd('poppyJump'); crew.forEach((f) => bubble(f, '3, 2, 1... LIFT! 🏋️', 1500)); } const k = ease((t - 1.4) / 1.4); dy = -rise * k; }
          else if (t < 9.8) { const u = t - 2.8, fade = Math.min(1, u / 1.2); dx = A * Math.sin(u * 0.85) * fade; dy = -rise + 50 * Math.sin(u * 1.7) * fade; }
          else { const k = backOut(Math.min(1, (t - 9.8) / 2.2)); const u = 7; dx = A * Math.sin(u * 0.85) * (1 - ease(Math.min(1, (t - 9.8) / 1.2))); dy = (-rise + 50 * Math.sin(u * 1.7)) * (1 - k); if (t > 9.8 && !tick.back) { tick.back = true; crew.forEach((f) => bubble(f, 'Home time! 🏠', 1500)); } }
          const rot = Math.max(-9, Math.min(9, (dx - lastDx) * 1.6 + (t > 2.8 && t < 9.8 ? Math.sin(t * 2.2) * 2 : 0))); lastDx = dx;
          setDock(dx, dy, rot);
          place();
          if (t > 3 && t < 9.5 && t > nextQuip) { nextQuip = t + 2.2; const f = rand(crew); bubble(f, rand(quips), 1700); snd('poppyBlip', f.def.pitch * 1.5); }
          requestAnimationFrame(tick);
        };
        tick();
      });
      setDock(0, 0, 0);
    } catch (e) {} finally {
      dock.style.translate = ''; dock.style.rotate = ''; dock.style.zIndex = '';
      crew.forEach((f) => { f.float = null; f.lookAt = null; });
      try { w.release(); } catch (e) {}
      await wait(1500);
      try {
        crew.forEach((f) => bubble(f, rand(['Back safe and sound! 😅', 'Best. Trip. Ever.', 'Nobody tell the dock.']), 2400));
        happy(a, 2000); snd('poppyHappy');
      } catch (e) {}
      crew.forEach((f) => { f.talking = false; });
      w.setBusy(false); convoOn = false; dockBusy = false;
    }
    return true;
  }
  window.Friends = { dockFly, trip: () => { const z = friends.find((f) => f.def.alien); return z && ufoTrip(z); }, abduct: () => { const z = friends.find((f) => f.def.alien); return z && abduct(z); } };
  (function dockLoop() {
    setTimeout(async () => { try { if (Math.random() < 0.85) await dockFly(); } catch (e) {} dockLoop(); }, 240000 + Math.random() * 240000);
  })();

  /* ---------- talking: little thoughts now and then, and chats with each other and with Poppy ---------- */
  let convoOn = false;
  const ready = () => friends.filter((f) => f.ready && f.stand && !f.tween && !f.drag && !f.hover && !f.talking);
  async function quipLoop(f, i) {
    await wait(14000 + i * 5500);
    for (;;) {
      await wait(26000 + Math.random() * 30000);
      const w = W(); if (!w || convoOn || !f.stand || f.tween || f.drag || f.hover || f.talking || document.hidden) continue;
      const P = w.poppy(); if (!P.started || P.away || Date.now() - lastSpoke < 7000) continue;
      const t = rand(QUIPS[f.def.id]);
      happy(f, 1500); snd('poppyBlip', f.def.pitch * 1.4);
      bubble(f, t, talkMs(t) + 800);
    }
  }
  const poppySay = (text) => { try { return window.Poppy.say([text], { priority: 3, force: true, emotion: 'happy', sound: 'poppyHi' }); } catch (e) {} };
  async function convo() {
    const w = W(); if (!w || convoOn || reduced) return;
    const P = w.poppy(); if (!P.started || P.away || P.sleeping) return;
    const cand = ready(); if (!cand.length) return;
    let script = rand(CONVOS);
    if (script.poppy && !(P.grounded && P.stand)) script = CONVOS.find((c) => !c.poppy);
    if (!script.poppy && cand.length < 2) { script = CONVOS.find((c) => c.poppy && P.grounded && P.stand); if (!script) return; }
    const a = rand(cand);
    const b = script.poppy ? 'poppy' : rand(cand.filter((c) => c !== a));
    convoOn = true; a.talking = true; if (b !== 'poppy') b.talking = true;
    const actors = script.lines.some((l) => l[0] === 1) && b === 'poppy' && script.lines[0][0] === 1 ? [b, a] : [a, b];
    const nameOf = (x) => (x === 'poppy' ? 'Poppy' : x.def.name);
    try {
      // walk up to each other
      const list = surfaceList();
      const bx = b === 'poppy' ? P.x : b.x + b.size / 2;
      const bs = b === 'poppy' ? list.find((q) => w.same(q, P.stand)) : list.find((q) => w.same(q, b.stand));
      if (!bs) return;
      const side = Math.random() < 0.5 ? -1 : 1, gap = a.size * 0.95;
      if (!w.same(a.stand, bs)) await hopTo(a, bs, bx + side * gap); else await walk(a, bx + side * gap, 80, 4000);
      if (!a.stand) return;
      a.lookAt = { x: bx, y: b === 'poppy' ? a.y : b.y + b.size / 2 };
      if (b !== 'poppy') b.lookAt = { x: a.x + a.size / 2, y: a.y + a.size / 2 };
      await wait(500);
      for (const [who, raw] of script.lines) {
        const sp = actors[who], text = raw.replace('{a}', nameOf(a)).replace('{b}', nameOf(b));
        if (sp === 'poppy') await poppySay(text);
        else { happy(sp, 1500); snd('poppyBlip', sp.def.pitch * 1.4); bubble(sp, text, talkMs(text)); }
        await wait(talkMs(text) + 300);
      }
      if (script.then === 'dance') {
        const crew = [a, b].filter((x) => x !== 'poppy');
        for (let k = 0; k < 4; k++) { crew.forEach((c) => { c.body.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${k % 2 ? 10 : -10}deg) translateY(-8px)` }, { transform: 'rotate(0)' }], { duration: 300, easing: 'ease-in-out' }); happy(c, 1000); }); snd('poppyBlip', 1 + k * 0.15); await wait(300); }
      } else if (script.then === 'race') {
        const others = surfaceList().filter((q) => !w.same(q, a.stand) && q.kind !== 'floor' && q.kind !== 'text');
        if (others.length && b !== 'poppy') { const t = rand(others), x = t.left + 60 + Math.random() * Math.max(1, t.right - t.left - 120); await Promise.all([hopTo(a, t, x), hopTo(b, t, x + 70)]); happy(a, 1500); happy(b, 1500); }
      }
    } catch (e) {} finally {
      a.lookAt = null; a.talking = false; if (b !== 'poppy') { b.lookAt = null; b.talking = false; }
      convoOn = false;
    }
  }
  function convoLoop() {
    setTimeout(async () => { try { if (Math.random() < 0.8) await convo(); } catch (e) {} convoLoop(); }, 32000 + Math.random() * 28000);
  }

  function start() {
    const w = W(); if (!w) return setTimeout(start, 600);
    const P = w.poppy(); if (!P.started) return setTimeout(start, 600);
    const crew = phone() ? FAMILY.slice(0, 2) : FAMILY;
    crew.forEach((def, i) => {
      const f = build(def);
      f.size = sizeOf(); f.el.style.setProperty('--sz', f.size + 'px');
      setTimeout(() => {
        const list = surfaceList();
        f.x = Math.random() * (innerWidth - 120) + 40; f.y = -f.size - 20; f.ready = true;
        // each one gets its own spot to live in (the first free surface of the kind it likes)
        const taken = friends.map((o) => o.home).filter(Boolean);
        const free = (q) => !taken.some((h) => h.el === q.el && h.kind === q.kind);
        let target = null;
        for (const kind of HOME_PREF[def.id] || []) { const c = list.filter((q) => q.kind === kind && free(q)); if (c.length) { target = rand(c); break; } }
        target = target || list.find((q) => q.kind === 'dock') || list[list.length - 1];
        if (target) { f.home = { el: target.el, kind: target.kind }; hopTo(f, target, target.left + f.size + Math.random() * Math.max(1, target.right - target.left - f.size * 2)); }
        director(f, i); quipLoop(f, i);
      }, 1200 + i * 700);
    });
    const zorp = friends.find((f) => f.def.alien);
    if (zorp) setTimeout(() => { ufo = buildUfo(); const h = zorp.home && surfaceList().find((q) => w.same(q, zorp.home)); if (h) ufoGlide({ surf: h, x: h.left + ufo.w + Math.random() * Math.max(1, h.right - h.left - ufo.w * 2) }); }, 2600 + crew.length * 700);
    requestAnimationFrame(loop); convoLoop();
    window.addEventListener('resize', () => friends.forEach((f) => { f.size = sizeOf(); f.el.style.setProperty('--sz', f.size + 'px'); }));
  }
  start();
})();
