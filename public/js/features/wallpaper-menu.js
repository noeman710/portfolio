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
    ];
  };
})();
