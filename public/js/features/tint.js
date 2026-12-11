/* Background colour swatches in the menu bar.
   The wallpapers are all blue; a hue shift on the wallpaper layers recolours any of them (see wallpaper.css). */
(function () {
  const KEY = 'icon_tint';
  const TINTS = ['blue', 'violet', 'emerald', 'crimson'];
  const root = document.documentElement;
  const swatches = [...document.querySelectorAll('.menu-swatches .swatch')];

  function set(tint, save) {
    if (!TINTS.includes(tint)) tint = 'blue';
    root.dataset.tint = tint;
    swatches.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.tint === tint)));
    if (save) { try { localStorage.setItem(KEY, tint); } catch (e) {} }
  }

  let saved = 'blue';
  try { saved = localStorage.getItem(KEY) || 'blue'; } catch (e) {}
  set(saved, false);
  swatches.forEach((b) => b.addEventListener('click', () => { set(b.dataset.tint, true); if (window.Sound && Sound.click) Sound.click(); }));
})();
