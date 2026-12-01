/* Private folder lock (Mediassive)
   The case studies inside a locked folder are NOT in filesystem.js: they live on the server and are only
   sent after the visitor enters the password (/api/mediassive). This file shows the popup and merges them in. */

window.Private = (function () {
  let unlocked = false;
  let overlay = null;

  const isOpen = () => unlocked;

  function merge(entries) {
    Object.assign(filesystem, entries);
    unlocked = true;
    if (typeof renderFinder === 'function') renderFinder();
  }

  // Every page load starts locked: drop any access cookie left from an earlier visit.
  try { fetch('/api/mediassive', { method: 'DELETE', credentials: 'same-origin', keepalive: true }); } catch (e) {}

  function close() {
    if (!overlay) return;
    const o = overlay; overlay = null;
    o.classList.remove('is-in');
    document.removeEventListener('keydown', o._esc);
    setTimeout(() => o.remove(), 200);
  }

  function show(title, done) {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'ml-overlay';
    overlay.innerHTML = `
      <div class="ml-card" role="dialog" aria-modal="true" aria-labelledby="ml-title">
        <div class="ml-lock"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg></div>
        <h2 class="ml-title" id="ml-title">Private work</h2>
        <p class="ml-text">The <strong>${title}</strong> folder contains work I did for a company I work with. It is confidential, so I only share it with clients and recruiters who want to see my work. Enter the access password to open it, or request it and I will send it to you.</p>
        <form class="ml-form" autocomplete="off">
          <input class="ml-input" type="password" placeholder="Password" aria-label="Password" autocomplete="off" required>
          <div class="ml-error" role="alert" aria-live="polite"></div>
          <button class="ml-btn ml-unlock" type="submit">Unlock</button>
        </form>
        <div class="ml-foot"><button class="ml-link ml-request" type="button">Request access</button><span>·</span><button class="ml-link ml-cancel" type="button">Not now</button></div>
      </div>`;
    document.body.appendChild(overlay);
    const card = overlay.querySelector('.ml-card');
    if (window.BorderGlow) window.BorderGlow.applyTab(card, { borderRadius: 24 });
    requestAnimationFrame(() => overlay && overlay.classList.add('is-in'));

    const input = overlay.querySelector('.ml-input');
    const err = overlay.querySelector('.ml-error');
    const btn = overlay.querySelector('.ml-unlock');
    setTimeout(() => input.focus(), 120);

    overlay._esc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', overlay._esc);
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('.ml-cancel').addEventListener('click', close);
    overlay.querySelector('.ml-request').addEventListener('click', () => { close(); WM.open('mail'); });

    overlay.querySelector('.ml-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = '';
      btn.disabled = true; btn.textContent = 'Checking…';
      try {
        const r = await fetch('/api/mediassive', {
          method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: input.value }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) {
          Sound.unlock(); merge(j.entries); close(); done();
          return;
        }
        err.textContent = j.error === 'too-many' ? 'Too many attempts. Please try again later.'
          : j.error === 'not-configured' ? 'This folder is locked for now. Please contact me for access.'
          : 'Wrong password. Please try again.';
      } catch (x) {
        err.textContent = 'Could not reach the server. Check your connection.';
      }
      Sound.denied();
      btn.disabled = false; btn.textContent = 'Unlock';
      card.classList.remove('is-shake'); void card.offsetWidth; card.classList.add('is-shake');
      input.select();
    });
  }

  // Ask for access to a locked folder, then call done().
  function ask(id, done) {
    if (unlocked) { done(); return; }
    show(filesystem[id].title, done);
  }

  return { isOpen, ask, close };
})();
