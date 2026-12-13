/* Wallpaper menu
   Adds "Change wallpaper" rows to the desktop right-click menu (see rowsForDesk in trash.js).
   The choice itself is applied by components/Wallpaper.jsx, which listens for 'wallpaper:set'. */

(function () {
  const KEY = 'icon_wallpaper';
  const OPTIONS = [
    { id: 'aero', thumb: '/assets/images/wallpapers/aero.jpg', text: 'Aero Shards' },
    { id: 'waves', thumb: '/assets/images/wallpapers/waves.jpg', text: 'Gradient Waves' },
    { id: 'dither', thumb: '/assets/images/wallpapers/dither.jpg', text: 'Dither' },
    { id: 'spiral', thumb: '/assets/images/wallpapers/spiral.jpg', text: 'Line Spiral' },
    { id: 'liquid', thumb: '/assets/images/wallpapers/liquid.jpg', text: 'Liquid (classic)' },
  ];

  function current() {
    const shown = document.documentElement.dataset.wallpaper; // what is really on screen
    if (shown) return shown;
    try { return localStorage.getItem(KEY) || 'liquid'; } catch (e) { return 'liquid'; }
  }

  // mascots on/off (Poppy and her friends)
  const MKEY = 'icon_mascots';
  const mascotsHidden = () => document.documentElement.dataset.mascots === 'off';
  function setMascots(on) {
    document.documentElement.dataset.mascots = on ? 'on' : 'off';
    try { localStorage.setItem(MKEY, on ? 'on' : 'off'); } catch (e) {}
    window.dispatchEvent(new CustomEvent('mascots:set', { detail: on }));
    syncToggle();
  }
  function syncToggle() {
    const b = document.getElementById('mascots-toggle');
    if (b) b.setAttribute('aria-checked', mascotsHidden() ? 'false' : 'true');
  }
  function bindToggle() {
    const b = document.getElementById('mascots-toggle');
    if (!b || b.dataset.bound) return;
    b.dataset.bound = '1';
    b.addEventListener('click', () => setMascots(mascotsHidden()));
    syncToggle();
  }
  bindToggle();
  document.addEventListener('DOMContentLoaded', bindToggle);
  setTimeout(bindToggle, 500); setTimeout(bindToggle, 2000);
  try { if (localStorage.getItem(MKEY) === 'off') document.documentElement.dataset.mascots = 'off'; } catch (e) {}

  window.deskMenuExtras = function () {
    const now = current();
    return [
      '-',
      { head: 'Wallpaper' },
      ...OPTIONS.map((o) => ({
        text: o.text,
        thumb: o.thumb,
        check: o.id === now,
        run: () => window.dispatchEvent(new CustomEvent('wallpaper:set', { detail: o.id })),
      })),
      '-',
      { head: 'Mascots' },
      { text: mascotsHidden() ? 'Show mascots' : 'Hide mascots', run: () => setMascots(mascotsHidden()) },
    ];
  };
})();
