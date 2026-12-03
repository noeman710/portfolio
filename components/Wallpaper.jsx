'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';

// Only the chosen wallpaper's code is downloaded (the shards pull in a whole WebGPU library).
const AeroShards = dynamic(() => import('./AeroShards'), { ssr: false });
const GradientWaves = dynamic(() => import('./GradientWaves'), { ssr: false });
const Dither = dynamic(() => import('./Dither'), { ssr: false });
const LineSpiral = dynamic(() => import('./LineSpiral'), { ssr: false });

// Download the wallpaper code before it is chosen, so switching feels instant: when the desktop menu opens
// (right-click / long-press), and on idle for desktop-class connections.
const loaders = { aero: () => import('./AeroShards'), waves: () => import('./GradientWaves'), dither: () => import('./Dither'), spiral: () => import('./LineSpiral') };
let warmed = false;
function warmUp() {
  if (warmed) return;
  warmed = true;
  Object.values(loaders).forEach((load) => load().catch(() => {}));
}

const KEY = 'icon_wallpaper'; // 'liquid' (default, the original animated wallpaper), 'aero', 'waves', 'dither' or 'spiral'
const CHOICES = ['aero', 'waves', 'dither', 'spiral', 'liquid'];

// Same blue family as the liquid wallpaper (#66B3FF).
const SHARDS = {
  shardColor: '#4F8FE6',
  accentColor: '#66B3FF',
  placement: 'full',
  material: 'glass',
  markers: 'plus',
  depthOfField: 0.75,
  vignette: 0.3,
  mouseInteraction: true,
  pulseOnClick: true,
  holdToGather: true,
  dpr: 1, // soft, glowing shards look the same at 1x and cost about half as much as 1.5x
};

// Gradient Waves recoloured to the same blue family.
const WAVES = {
  horizonColor: '#1450B8',
  waveColor: '#5AA0F5',
  crestColor: '#CFE6FF',
  speed: 0.4,
  amplitude: 2.5,
  relief: 1,
  brightness: 1.3,
  lightAngle: 120,
  mouseInteraction: true,
  swellOnClick: true,
  dpr: 1,
};

// Dither recoloured to the same blue family, on the same near-black as the cards.
const DITHER = {
  waveColor: '#4F8FE6',
  backgroundColor: '#05080C',
  ditherMode: 'bayer',
  colorNum: 4,
  waveSpeed: 0.05,
  waveFrequency: 3,
  waveAmplitude: 0.3,
  mouseEffect: 'erase',
  mouseRadius: 0.3,
  enableMouseInteraction: true,
  clickRipple: true,
  intro: true,
  dpr: 1,
};

// Line Spiral in the same blue family (light blue to royal blue).
const SPIRAL = {
  colors: ['#f2f5ff', '#7fb2ff', '#2f6bff'],
  lines: 5,
  layers: 3,
  twist: 1,
  speed: 1,
  spin: 0.2,
  streaks: 0.6,
  glow: 0.6,
  mouseInteraction: true,
  clickBurst: true,
  dpr: 1,
};

// Phones: fewer shards keeps the frame rate and the battery happy.
const isPhone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches;

function readChoice() {
  try { const v = localStorage.getItem(KEY); return CHOICES.includes(v) ? v : 'liquid'; } catch { return 'liquid'; }
}

export default function Wallpaper() {
  const [choice, setChoice] = useState('liquid');
  const [failed, setFailed] = useState(false); // WebGPU missing or crashed: quietly use the liquid wallpaper
  const [noGL2, setNoGL2] = useState(false);
  const [host, setHost] = useState(null);
  const [ready, setReady] = useState(false); // the chosen wallpaper's canvas exists

  // Mount point inside .desktop, right after the liquid canvas, so every desktop layer stays above it.
  useEffect(() => {
    const desktop = document.querySelector('.desktop');
    if (!desktop) return undefined;
    const el = document.createElement('div');
    el.className = 'wallpaper-aero';
    el.setAttribute('aria-hidden', 'true');
    const liquid = desktop.querySelector('.liquid-bg');
    if (liquid) liquid.after(el); else desktop.prepend(el);
    setHost(el);
    return () => el.remove();
  }, []);

  useEffect(() => {
    setChoice(readChoice());
    if (!('gpu' in navigator)) setFailed(true);
    try { if (!document.createElement('canvas').getContext('webgl2')) setNoGL2(true); } catch { setNoGL2(true); }
    const onSet = (e) => {
      const next = CHOICES.includes(e.detail) ? e.detail : 'liquid';
      try { localStorage.setItem(KEY, next); } catch {}
      setChoice(next);
    };
    window.addEventListener('wallpaper:set', onSet);
    window.addEventListener('contextmenu', warmUp, { once: true, capture: true });
    const conn = navigator.connection || {};
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 4000));
    if (!isPhone() && !conn.saveData) idle(warmUp);
    return () => { window.removeEventListener('wallpaper:set', onSet); window.removeEventListener('contextmenu', warmUp, true); };
  }, []);

  // What is really on screen: a wallpaper that can't run here quietly becomes the liquid one.
  const shown = choice === 'aero' && !failed ? 'aero' : choice === 'waves' && !noGL2 ? 'waves' : choice === 'dither' && !noGL2 ? 'dither' : choice === 'spiral' && !noGL2 ? 'spiral' : 'liquid';
  // Keep the liquid wallpaper on screen until the new canvas exists, so a click never shows a black gap.
  const useAero = shown !== 'liquid' && ready; // true while a canvas wallpaper covers the liquid one

  // What is really on screen (the menu reads this, so a browser without WebGPU shows Liquid as selected).
  useEffect(() => {
    if (!host) return undefined;
    setReady(false);
    if (shown === 'liquid') return undefined;
    const check = () => { if (host.querySelector('canvas')) { setReady(true); return true; } return false; };
    if (check()) return undefined;
    const mo = new MutationObserver(() => { if (check()) mo.disconnect(); });
    mo.observe(host, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [shown, host]);

  useEffect(() => {
    document.documentElement.dataset.wallpaper = shown;
  }, [shown]);

  // Hide + pause the liquid canvas while the shards are showing, resume when it is chosen again.
  useEffect(() => {
    const canvas = document.querySelector('.liquid-bg');
    if (canvas) canvas.style.visibility = useAero ? 'hidden' : '';
    const t = setTimeout(() => {
      if (window.LiquidBg) useAero ? window.LiquidBg.pause() : window.LiquidBg.play();
    }, 0);
    return () => clearTimeout(t);
  }, [useAero]);

  // Phones show windows as full-page opaque sheets: stop rendering the wallpaper behind them completely.
  useEffect(() => {
    if (!host) return undefined;
    const covered = () => isPhone() && !!document.querySelector('.os-window.is-visible, .trash-panel:not([hidden])');
    const sync = () => { host.style.display = shown !== 'liquid' && !covered() ? '' : 'none'; };
    host.style.visibility = ready ? '' : 'hidden'; // mounted but invisible until its canvas exists
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    return () => mo.disconnect();
  }, [host, shown, ready]);

  // GradientWaves removes its own canvas if the GPU refuses the shader; then use the liquid wallpaper instead of an empty screen.
  useEffect(() => {
    if (shown !== 'waves' || !host) return undefined;
    // The code downloads on demand, so give it a few seconds before giving up.
    const started = Date.now();
    const t = setInterval(() => {
      if (host.querySelector('canvas.gradient-waves-canvas')) clearInterval(t);
      else if (Date.now() - started > 6000) { clearInterval(t); setNoGL2(true); }
    }, 500);
    return () => clearInterval(t);
  }, [shown, host]);

  if (!host || shown === 'liquid') return null;
  if (shown === 'spiral') return createPortal(<LineSpiral key="spiral" {...SPIRAL} layers={isPhone() ? 2 : 3} />, host);
  if (shown === 'dither') return createPortal(<Dither key="dither" {...DITHER} pixelSize={isPhone() ? 3 : 2} />, host);
  if (shown === 'waves') return createPortal(<GradientWaves key="waves" {...WAVES} quality={isPhone() ? 'low' : 'medium'} />, host);
  return createPortal(
    <AeroShards key="aero" {...SHARDS} count={isPhone() ? 400 : 800} onError={(err) => { console.warn('Aero Shards unavailable, using the liquid wallpaper.', err); setFailed(true); }} />,
    host,
  );
}
