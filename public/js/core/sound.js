/* Sound design
   Small synthesized UI sounds via the Web Audio API. Everything is generated tones/noise, no audio files.
   The audio context only starts after a real user gesture (autoplay policy); the mute state persists per browser. */

const Sound = (() => {
  let ctx = null;
  let masterGain = null;
  let muted = false;
  let lastPlay = 0; // when a sound last started, so the global click fallback never doubles up
  try {
    muted = localStorage.getItem('sound-muted') === '1';
  } catch (e) {}

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.85;
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function resume() {
    const c = ensureContext();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone({ freq = 440, duration = 0.08, type = 'sine', gain = 0.2, glideTo = null, track = true }) {
    const c = ensureContext();
    if (track) lastPlay = performance.now();
    if (!c || muted) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, c.currentTime + duration);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, c.currentTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
    osc.connect(g);
    g.connect(masterGain);
    osc.start();
    osc.stop(c.currentTime + duration + 0.02);
  }

  function noiseBurst({ duration = 0.05, gain = 0.12, filterFreq = 2000 } = {}) {
    const c = ensureContext();
    lastPlay = performance.now();
    if (!c || muted) return;
    const size = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, size, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start();
  }

  return {
    resume,
    isMuted() { return muted; },
    recentlyPlayed(ms = 80) { return performance.now() - lastPlay < ms; },
    setMuted(value) {
      muted = value;
      try { localStorage.setItem('sound-muted', value ? '1' : '0'); } catch (e) {}
      if (masterGain) masterGain.gain.value = muted ? 0 : 0.85;
    },

    open() { tone({ freq: 380, glideTo: 640, duration: 0.14, type: 'sine', gain: 0.2 }); },
    close() { tone({ freq: 460, glideTo: 220, duration: 0.13, type: 'sine', gain: 0.16 }); },
    click() { tone({ freq: 880, duration: 0.05, type: 'sine', gain: 0.1 }); },
    // Gravity mode: physical hit sounds. strength 0..1, kind = icon | card | widget | window
    impact(kind, strength = 0.5, bump = false) {
      const s = Math.max(0.05, Math.min(1, strength));
      const j = 0.9 + Math.random() * 0.25; // slight pitch variation so it never sounds looped
      if (kind === 'window') {
        tone({ freq: 120 * j, glideTo: 42, duration: 0.28, type: 'sine', gain: 0.5 * s });
        noiseBurst({ duration: 0.12, gain: 0.22 * s, filterFreq: 500 });
      } else if (kind === 'widget') {
        tone({ freq: 200 * j, glideTo: 70, duration: 0.17, type: 'sine', gain: 0.4 * s });
        noiseBurst({ duration: 0.06, gain: 0.16 * s, filterFreq: 1400 });
      } else if (kind === 'card') {
        tone({ freq: 340 * j, glideTo: 130, duration: 0.09, type: 'triangle', gain: 0.28 * s });
        noiseBurst({ duration: 0.035, gain: 0.1 * s, filterFreq: 3000 });
      } else {
        tone({ freq: 260 * j, glideTo: 90, duration: 0.12, type: 'sine', gain: 0.34 * s });
        noiseBurst({ duration: 0.045, gain: 0.13 * s, filterFreq: 2200 });
      }
      if (bump) tone({ freq: 1300 * j, duration: 0.03, type: 'square', gain: 0.03 * s }); // object-on-object tick
    },
    gravityOn() {
      tone({ freq: 700, glideTo: 90, duration: 0.55, type: 'sawtooth', gain: 0.07 });
      noiseBurst({ duration: 0.5, gain: 0.07, filterFreq: 900 });
    },
    gravityOff() { tone({ freq: 160, glideTo: 820, duration: 0.6, type: 'sine', gain: 0.14 }); },
    hover() { tone({ freq: 1500, duration: 0.025, type: 'sine', gain: 0.035 }); },
    coffee() {
      tone({ freq: 320, glideTo: 210, duration: 0.11, type: 'triangle', gain: 0.18 });
      noiseBurst({ duration: 0.07, gain: 0.09, filterFreq: 1200 });
    },
    // password popup: bright rising chime when correct, low double buzz when wrong
    unlock() {
      tone({ freq: 660, duration: 0.12, type: 'sine', gain: 0.18 });
      setTimeout(() => tone({ freq: 880, duration: 0.14, type: 'sine', gain: 0.18 }), 100);
      setTimeout(() => tone({ freq: 1320, duration: 0.26, type: 'sine', gain: 0.16 }), 210);
    },
    denied() {
      tone({ freq: 190, glideTo: 150, duration: 0.14, type: 'square', gain: 0.09 });
      setTimeout(() => tone({ freq: 160, glideTo: 120, duration: 0.2, type: 'square', gain: 0.09 }), 150);
    },
    // colour wheel: a soft tick while dragging (pitch follows the hue) and a little chime when you let go
    tick(hue) { tone({ freq: 360 + (hue / 360) * 720, duration: 0.05, type: 'sine', gain: 0.07 }); },
    pick(hue) {
      const f = 360 + (hue / 360) * 720;
      tone({ freq: f, duration: 0.16, type: 'sine', gain: 0.14 });
      setTimeout(() => tone({ freq: f * 1.5, duration: 0.2, type: 'sine', gain: 0.1 }), 70);
    },
    // Poppy, the mascot: cute synthesized voice
    poppyJump() { tone({ freq: 420, glideTo: 900, duration: 0.11, gain: 0.12 }); },
    poppyLand() { tone({ freq: 300, glideTo: 180, duration: 0.07, gain: 0.1 }); },
    poppyBoing() { tone({ freq: 360, glideTo: 220, duration: 0.14, gain: 0.13 }); setTimeout(() => tone({ freq: 520, glideTo: 380, duration: 0.1, gain: 0.08 }), 60); },
    poppyUfo() { tone({ freq: 300, glideTo: 760, duration: 0.3, gain: 0.1 }); setTimeout(() => tone({ freq: 760, glideTo: 320, duration: 0.32, gain: 0.1 }), 280); },
    poppyBeam() { [0, 90, 180, 270].forEach((d, i) => setTimeout(() => tone({ freq: 520 + i * 110, glideTo: 440 + i * 90, duration: 0.14, type: 'triangle', gain: 0.08 }), d)); },
    poppyHi() { tone({ freq: 880, glideTo: 1250, duration: 0.09, gain: 0.14 }); setTimeout(() => tone({ freq: 1100, glideTo: 1650, duration: 0.11, gain: 0.14 }), 100); },
    poppyHappy() { [740, 932, 1244].forEach((f, i) => setTimeout(() => tone({ freq: f, duration: 0.09, gain: 0.13 }), i * 75)); },
    poppyBoop() { tone({ freq: 560 + Math.random() * 120, glideTo: 880, duration: 0.08, type: 'sine', gain: 0.16 }); },
    poppySurprised() { tone({ freq: 520, glideTo: 1500, duration: 0.1, gain: 0.15 }); },
    poppyAnnoyed() { tone({ freq: 430, glideTo: 270, duration: 0.14, type: 'triangle', gain: 0.17 }); setTimeout(() => tone({ freq: 380, glideTo: 230, duration: 0.17, type: 'triangle', gain: 0.15 }), 150); },
    poppyAngry() { tone({ freq: 190, glideTo: 120, duration: 0.2, type: 'square', gain: 0.07 }); noiseBurst({ duration: 0.06, gain: 0.08, filterFreq: 2600 }); setTimeout(() => tone({ freq: 210, glideTo: 110, duration: 0.22, type: 'square', gain: 0.07 }), 180); },
    poppySleepy() { tone({ freq: 520, glideTo: 300, duration: 0.5, gain: 0.1 }); },
    poppyLove() { [880, 1175, 1480, 1760].forEach((f, i) => setTimeout(() => tone({ freq: f, duration: 0.1, gain: 0.12 }), i * 70)); },
    // tiny talking blip per letter (does not count as a "click sound" for the global click fallback)
    poppyBlip(pitch = 1) { tone({ freq: (520 + Math.random() * 260) * pitch, duration: 0.035, type: 'sine', gain: 0.045, track: false }); },
    boot() { tone({ freq: 220, glideTo: 460, duration: 0.5, type: 'sine', gain: 0.14 }); },
  };
})();

function initSound() {
  const btn = document.getElementById('sound-toggle');
  if (btn) {
    btn.setAttribute('aria-pressed', Sound.isMuted() ? 'true' : 'false');
    btn.addEventListener('click', () => {
      const next = !Sound.isMuted();
      Sound.setMuted(next);
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
    });
  }

  // Every click on an interactive element makes a sound. Specific sounds (open/close windows, coffee, etc.) play
  // from their own handlers first; this bubbling listener only adds the generic click when none played.
  const INTERACTIVE = 'button, a[href], [role="button"], [role="radio"], [role="switch"], [role="menuitem"], [data-open], .desktop-icon, .dock-item, .finder-file, .ctx-item, summary, label, input[type="checkbox"], input[type="radio"], select';
  document.addEventListener('click', (e) => {
    if (!e.isTrusted || !(e.target instanceof Element) || e.target.closest('[data-silent]')) return;
    if (!e.target.closest(INTERACTIVE) || e.target.closest('#sound-toggle')) return;
    if (!Sound.recentlyPlayed()) Sound.click();
  });

  // The audio context can only start after a genuine user gesture.
  const wake = () => { Sound.resume(); };
  document.addEventListener('pointerdown', wake, { once: true });
  document.addEventListener('keydown', wake, { once: true });
}
