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
        <svg viewBox="-20 -20 394 394" class="poppy-svg" aria-hidden="true">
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
  let target = { x: 0, y: 0 };
  const cursor = { x: vw / 2, y: vh / 2, has: false, lastMove: 0 };
  let mode = 'follow';        // follow | goto
  let gotoUntil = 0;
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
  const seen = new Set();
  const cool = {};

  const home = () => (phone()
    ? { x: vw - SIZE() - 12, y: vh - SIZE() - 168 }
    : { x: Math.round(vw * 0.66), y: vh - SIZE() - 128 });
  const clampPos = (p) => ({
    x: clamp(p.x, 8, vw - SIZE() - 8),
    y: clamp(p.y, 36, vh - SIZE() - (phone() ? 150 : 100)),
  });
  const center = () => ({ x: pos.x + SIZE() / 2, y: pos.y + SIZE() / 2 });

  function render() {
    root.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
    placeBubble();
  }

  /* ---------- movement ---------- */
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  function tick() {
    raf = 0;
    const now = Date.now();
    if (mode === 'goto' && now > gotoUntil) mode = 'follow';

    let t = target;
    if (mode === 'follow') {
      const c = center();
      if (!phone() && !sleeping && !away && cursor.has && now - cursor.lastMove < 4000) {
        const dx = c.x - cursor.x, dy = c.y - cursor.y, d = Math.hypot(dx, dy) || 1;
        // she trails the cursor at a distance: when you are far she drifts after you, when you come close she stays put so you can poke her
        if (d > 300) t = clampPos({ x: cursor.x + (dx / d) * 190 - SIZE() / 2, y: cursor.y + (dy / d) * 190 - SIZE() / 2 });
        else t = { x: pos.x, y: pos.y };
      } else if (sleeping || away) t = { x: pos.x, y: pos.y };
      else t = { x: pos.x, y: pos.y };
    }
    target = t;

    const k = reduced ? 1 : mode === 'goto' ? 0.07 : 0.035;
    const ox = pos.x, oy = pos.y;
    pos.x += (t.x - pos.x) * k;
    pos.y += (t.y - pos.y) * k;
    const vx = pos.x - ox;
    lean.style.transform = reduced ? '' : `rotate(${clamp(vx * 2.2, -14, 14).toFixed(1)}deg)`;
    render();
    updateLook();
    if (Math.abs(t.x - pos.x) > 0.4 || Math.abs(t.y - pos.y) > 0.4) wake();
    else lean.style.transform = '';
  }

  function goTo(rect) {
    const s = SIZE();
    let p;
    if (rect.top < 60) p = { x: rect.left + rect.width / 2 - s / 2, y: rect.bottom + 14 };           // menu bar items: sit below
    else if (rect.left + rect.width / 2 > vw / 2) p = { x: rect.left - s - 16, y: rect.top + rect.height / 2 - s / 2 };
    else p = { x: rect.right + 16, y: rect.top + rect.height / 2 - s / 2 };
    target = clampPos(p);
    mode = 'goto';
    gotoUntil = Date.now() + 10000;
    wake();
    return new Promise((res) => {
      const t0 = Date.now();
      const iv = setInterval(() => {
        if (Math.hypot(target.x - pos.x, target.y - pos.y) < 8 || Date.now() - t0 > 2600) { clearInterval(iv); res(); }
      }, 80);
    });
  }

  /* ---------- eyes ---------- */
  function updateLook() {
    const c = center();
    const src = lookOverride || (cursor.has ? cursor : null);
    if (!src || reduced) { lookG.style.transform = 'translate(0,0)'; return; }
    const dx = src.x - c.x, dy = src.y - c.y, d = Math.hypot(dx, dy) || 1;
    const m = Math.min(1, d / 260) * 20;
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

  function canSpeak(o = {}) {
    const pr = o.priority ?? 1;
    if (!started || away) return false;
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
    const h = clampPos(home()); pos.x = h.x; pos.y = h.y; target = { ...h }; render();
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
      await goTo(el.getBoundingClientRect());
      const r = el.getBoundingClientRect();
      lookOverride = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    if (el) { el.classList.add('poppy-glow'); setTimeout(() => el.classList.remove('poppy-glow'), 4200); }
    hop();
    await say(tip.lines, { priority: 2, emotion: 'happy', sound: 'poppyHi', force: true });
    setTimeout(() => { lookOverride = null; if (mode === 'goto') mode = 'follow'; wake(); }, 1800);
  }

  setInterval(() => {
    if (!started || away || sleeping || speaking) return;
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
    'case-viewer': [['A case study 🤓', 'The good stuff is in the details.'], 'happy'],
  };

  document.querySelectorAll('.os-window').forEach((w) => {
    const id = w.id.replace(/^win-/, '');
    let was = w.classList.contains('is-visible');
    new MutationObserver(() => {
      const now = w.classList.contains('is-visible');
      if (now && !was) {
        seen.add('win:' + id); seen.add(id); lastActivity = Date.now(); wakeUp(true);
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

  /* ---------- pointer ---------- */
  window.addEventListener('pointermove', (e) => {
    cursor.x = e.clientX; cursor.y = e.clientY; cursor.has = true; cursor.lastMove = Date.now();
    lastActivity = cursor.lastMove;
    if (sleeping) wakeUp();
    wake();
  }, { passive: true });
  window.addEventListener('resize', () => {
    vw = innerWidth; vh = innerHeight;
    const c = clampPos(pos); pos.x = c.x; pos.y = c.y; target = { ...c }; render();
  });

  /* ---------- start (after the boot screen and the welcome card) ---------- */
  function bootBusy() {
    const b = $('#boot-screen');
    if (b) { const cs = getComputedStyle(b); if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05) return true; }
    return !!$('.welcome-overlay.is-visible');
  }
  function start() {
    started = true;
    const h = clampPos(home());
    pos.x = h.x; pos.y = h.y; target = { ...h }; render();
    root.classList.remove('is-away');
    hop();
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

  window.Poppy = { say, feel };
})();
