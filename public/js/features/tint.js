/* Background colour: the default blue, or any colour from the wheel in the menu bar.
   The wallpapers are all blue (hue ~217deg); rotating their hue recolours any of them (see wallpaper.css). */
(function () {
  const KEY = 'icon_hue';
  const BASE_HUE = 217;
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const blueBtn = $('tint-blue'), wheelBtn = $('tint-wheel'), pop = $('wheel-pop');
  const wheel = $('wheel'), knob = $('wheel-knob'), center = $('wheel-center'), reset = $('wheel-reset');
  if (!blueBtn || !wheelBtn || !wheel) return;

  let hue = null; // null = default blue

  function paint() {
    const custom = hue !== null;
    root.dataset.tint = custom ? 'custom' : 'blue';
    if (custom) root.style.setProperty('--hue-rot', (hue - BASE_HUE) + 'deg'); else root.style.removeProperty('--hue-rot');
    blueBtn.setAttribute('aria-pressed', String(!custom));
    wheelBtn.setAttribute('aria-pressed', String(custom));
    const h = custom ? hue : BASE_HUE;
    const a = (h * Math.PI) / 180, r = 54; // knob sits on the ring (ring radius 70, inner 39)
    knob.style.transform = `translate(${Math.sin(a) * r}px, ${-Math.cos(a) * r}px)`;
    center.style.background = custom ? `hsl(${h} 85% 58%)` : '#4F8FE6';
    wheel.setAttribute('aria-valuenow', String(Math.round(h)));
  }
  function save() { try { hue === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, String(Math.round(hue))); } catch (e) {} }

  try { const v = parseFloat(localStorage.getItem(KEY)); if (Number.isFinite(v)) hue = ((v % 360) + 360) % 360; } catch (e) {}
  paint();

  let lastTick = 0;
  function fromEvent(e) {
    const b = wheel.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
    hue = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    paint();
    const now = performance.now();
    if (now - lastTick > 55) { lastTick = now; Sound.tick(hue); }
  }
  let dragging = false;
  wheel.addEventListener('pointerdown', (e) => { dragging = true; wheel.setPointerCapture(e.pointerId); fromEvent(e); });
  wheel.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
  const end = () => { if (dragging) { dragging = false; save(); Sound.pick(hue ?? BASE_HUE); } };
  wheel.addEventListener('pointerup', end);
  wheel.addEventListener('pointercancel', end);
  wheel.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 15 : 5;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') hue = (((hue ?? BASE_HUE) + step) % 360);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') hue = (((hue ?? BASE_HUE) - step + 360) % 360);
    else return;
    e.preventDefault(); paint(); save(); Sound.tick(hue);
  });

  const open = (on) => { if (on === pop.hidden) (on ? Sound.open() : Sound.close()); pop.hidden = !on; wheelBtn.setAttribute('aria-expanded', String(on)); };
  wheelBtn.addEventListener('click', (e) => { e.stopPropagation(); if (hue === null) { hue = 280; paint(); save(); } open(pop.hidden); });
  blueBtn.addEventListener('click', () => { hue = null; paint(); save(); open(false); Sound.pick(BASE_HUE); });
  reset.addEventListener('click', () => { hue = null; paint(); save(); open(false); Sound.pick(BASE_HUE); });
  document.addEventListener('pointerdown', (e) => { if (!pop.hidden && !e.target.closest('.menu-swatches')) open(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
})();
