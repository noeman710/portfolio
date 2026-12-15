/* Window manager
   Open / close / focus / maximise windows, dock indicators, menu-bar title. */

const WM = {
  zCounter: 100,
  openWindows: new Set(),
  lastFocusedTrigger: null,

  getWindowEl(id) {
    return document.getElementById('win-' + id);
  },

  open(id, triggerEl, skipHistory) {
    const entry = filesystem[id];
    if (!entry) return;

    if (entry.kind === 'folder') {
      this.open('work', triggerEl, true);
      openFinderFolder(id, skipHistory);
      return;
    }
    if (entry.kind === 'pdf') {
      openResume();
      return;
    }
    if (entry.kind === 'case-study') {
      this.openCaseStudy(id, skipHistory);
      return;
    }
    if (entry.kind === 'photo') {
      openLightbox(entry.data.src, entry.data.alt);
      return;
    }
    if (entry.kind === 'maps') {
      ensureTangierMap();
    }

    if (id === 'work' && !this.openWindows.has('work') && finderFolder !== 'work') {
      finderFolder = 'work';
      renderFinder();
    }

    if (!skipHistory && routerBooted && ROUTE_APP_IDS.includes(id)) {
      routeNavigate(id, null);
    }

    const el = this.getWindowEl(id);
    if (!el) return;

    this.lastFocusedTrigger = triggerEl || document.activeElement;
    el.classList.add('is-visible');
    el.setAttribute('aria-hidden', 'false');
    this.focus(id);
    this.openWindows.add(id);
    this.updateDockIndicators();
    this.updateMenuBarTitle();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.add('is-animated-in');
        if (entry.kind === 'maps' && tangierMap) tangierMap.invalidateSize();
      });
    });

    const firstField = el.querySelector('input, textarea, button.finder-file, .window-body [tabindex]');
    if (firstField) setTimeout(() => firstField.focus(), 60);
  },

  openCaseStudy(id, skipHistory) {
    const data = filesystem[id].data;
    const el = document.getElementById('win-case-viewer');
    if (!el) return;

    if (!skipHistory && routerBooted) {
      routeNavigate('work', id, filesystem[id].parent !== 'work' ? filesystem[id].parent : null);
    }
    if (!this.openWindows.has('work')) {
      this.open('work', null, true);
    }

    el.querySelector('.case-title').textContent = data.title;
    el.querySelector('.case-tag').textContent = data.tag;
    el.querySelector('.case-summary').textContent = data.summary;

    const visual = el.querySelector('.case-visual');
    if (data.cover) {
      visual.innerHTML = `<img src="${data.cover}" alt="${data.title} cover" loading="lazy">`;
    } else {
      visual.innerHTML = `<span class="case-glyph">${data.title.charAt(0)}</span>`;
    }

    const linksRow = el.querySelector('.case-links');
    if (linksRow) {
      const links = data.links || {};
      const buttons = [];
      if (links.live) {
        buttons.push(`<a href="${links.live}" target="_blank" rel="noopener" class="case-link-btn case-link-live">View Live</a>`);
      }
      if (links.behance) {
        buttons.push(`<a href="${links.behance}" target="_blank" rel="noopener" class="case-link-btn case-link-behance">View on Behance</a>`);
      }
      if (links.instagram) {
        buttons.push(`<a href="${links.instagram}" target="_blank" rel="noopener" class="case-link-btn case-link-instagram">View on Instagram</a>`);
      }
      if (links.guide) {
        buttons.push(`<a href="${links.guide}" target="_blank" rel="noopener" class="case-link-btn case-link-guide">View Guidelines (PDF)</a>`);
      }
      linksRow.innerHTML = buttons.join('');
      linksRow.style.display = buttons.length ? 'flex' : 'none';
    }

    el.querySelector('.case-paragraphs').innerHTML = data.body.map((p) => `<p>${p}</p>`).join('');
    const uxBox = el.querySelector('.case-ux');
    if (uxBox) {
      const ux = data.ux;
      uxBox.hidden = !ux;
      uxBox.innerHTML = ux
        ? `<h3 class="case-ux-title">UX approach</h3>
           <div class="case-ux-keywords">${ux.keywords.map((k) => `<span>${k}</span>`).join('')}</div>
           <dl class="case-ux-list">${ux.rows.map(([label, text]) => `<div><dt>${label}</dt><dd>${text}</dd></div>`).join('')}</dl>`
        : '';
    }
    renderCaseExtras(el, data);
    el.querySelector('.case-role').textContent = data.role;
    el.querySelector('.case-context').textContent = data.context;
    el.querySelector('.case-scope').textContent = data.scope;
    el.querySelector('.window-title').textContent = data.title;

    el.classList.add('is-visible');
    el.setAttribute('aria-hidden', 'false');
    this.focus('case-viewer');
    this.openWindows.add('case-viewer');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.classList.add('is-animated-in'));
    });
  },

  close(id, skipHistory) {
    if (!skipHistory && routerBooted && (ROUTE_APP_IDS.includes(id) || id === 'case-viewer')) {
      if (id === 'work' && routeState.folder && !routeState.case) {
        // inside a sub-folder the history has an extra step: close the window directly and reset the URL
        history.replaceState(emptyRoute(), '', '/');
        routeState = emptyRoute();
        finderFolder = 'work';
        renderFinder();
        this.close(id, true);
        return;
      }
      const isCurrentRoute = (id === 'case-viewer' && routeState.case) ||
        (id === routeState.app && !routeState.case);
      if (isCurrentRoute && history.state && (history.state.app || history.state.case)) {
        history.back();
        return;
      }
    }

    const el = this.getWindowEl(id);
    if (!el) return;
    el.classList.remove('is-animated-in');
    el.setAttribute('aria-hidden', 'true');
    this.openWindows.delete(id);
    this.updateDockIndicators();
    this.updateMenuBarTitle();

    const finish = () => el.classList.remove('is-visible');
    if (REDUCED_MOTION) { finish(); return; }
    setTimeout(finish, 260);

    if (this.lastFocusedTrigger && document.body.contains(this.lastFocusedTrigger)) {
      this.lastFocusedTrigger.focus();
    }
  },

  focus(id) {
    const el = this.getWindowEl(id);
    if (!el) return;
    this.zCounter += 1;
    el.style.zIndex = this.zCounter;
    document.querySelectorAll('.os-window').forEach((w) => w.classList.remove('is-focused'));
    el.classList.add('is-focused');
    this.updateMenuBarTitle();
  },

  toggleMaximize(id) {
    const el = this.getWindowEl(id);
    if (!el) return;
    if (el.dataset.maximized === 'true') {
      el.style.width = el.dataset.prevWidth || '';
      el.style.height = el.dataset.prevHeight || '';
      el.style.top = el.dataset.prevTop || '';
      el.style.left = el.dataset.prevLeft || '';
      el.dataset.maximized = 'false';
    } else {
      el.dataset.prevWidth = el.style.width;
      el.dataset.prevHeight = el.style.height;
      el.dataset.prevTop = el.style.top;
      el.dataset.prevLeft = el.style.left;
      el.style.top = '38px';
      el.style.left = '16px';
      el.style.width = 'calc(100vw - 32px)';
      el.style.height = 'calc(100vh - 110px)';
      el.dataset.maximized = 'true';
    }
  },

  updateDockIndicators() {
    document.querySelectorAll('.dock-item[data-id]').forEach((btn) => {
      btn.classList.toggle('is-open', this.openWindows.has(btn.dataset.id));
    });
  },

  updateMenuBarTitle() {
    const nameEl = document.querySelector('.menu-app-name');
    if (!nameEl) return;
    let topId = null;
    let topZ = -1;
    document.querySelectorAll('.os-window.is-visible').forEach((w) => {
      const z = parseInt(w.style.zIndex || '0', 10);
      if (z > topZ) { topZ = z; topId = w.id; }
    });
    if (!topId) { nameEl.textContent = 'Noemane El Afia'; return; }
    const titleEl = document.querySelector('#' + topId + ' .window-title');
    nameEl.textContent = titleEl ? titleEl.textContent : 'Finder';
  },
};

function openResume() {
  const link = document.getElementById('resume-download-link');
  if (link) window.open(link.href, '_blank');
}


/* user flows, personas and low-fi screens inside the case viewer */
const escHtml = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function renderCaseExtras(el, data) {
  const flowsBox = el.querySelector('.case-flows');
  const flows = data.flows || [];
  if (flowsBox) {
    flowsBox.hidden = !flows.length;
    flowsBox.innerHTML = flows.length
      ? `<h3 class="case-ux-title">User flow</h3>` + flows.map((f) => `
        <figure class="flow">
          <figcaption><strong>${escHtml(f.title)}</strong>${f.who ? `<span>${escHtml(f.who)}</span>` : ''}</figcaption>
          ${flowSvg(f)}
        </figure>`).join('')
      : '';
  }

  const pBox = el.querySelector('.case-personas');
  const personas = data.personas || [];
  if (pBox) {
    pBox.hidden = !personas.length;
    const list = (title, arr) => arr && arr.length ? `<h5>${title}</h5><ul>${arr.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>` : '';
    pBox.innerHTML = personas.length
      ? `<h3 class="case-ux-title">User personas</h3><div class="persona-grid">${personas.map((p) => `
        <article class="persona">
          ${p.img ? `<img src="${escHtml(p.img)}" alt="${escHtml(p.name)}" loading="lazy">` : `<span class="persona-av">${escHtml((p.name || '?').charAt(0))}</span>`}
          <h4>${escHtml(p.name)}</h4>
          <p class="persona-role">${escHtml([p.age, p.role].filter(Boolean).join(' · '))}</p>
          ${p.quote ? `<blockquote>${escHtml(p.quote)}</blockquote>` : ''}
          ${list('Goals', p.goals)}${list('Frustrations', p.frustrations)}${list('Habits', p.habits)}
        </article>`).join('')}</div>`
      : '';
  }

  const sBox = el.querySelector('.case-screens');
  const screens = data.screens || [];
  if (sBox) {
    sBox.hidden = !screens.length;
    sBox.innerHTML = screens.length
      ? `<h3 class="case-ux-title">Low-fidelity screens</h3><div class="screen-grid">${screens.map((s) => `
        <figure><img src="${escHtml(s.src)}" alt="${escHtml(s.caption || 'Low-fidelity screen')}" loading="lazy">${s.caption ? `<figcaption>${escHtml(s.caption)}</figcaption>` : ''}</figure>`).join('')}</div>`
      : '';
  }
}


/* FigJam-style flow: pills, steps, diamonds, connector lines, Yes/No branches that loop back */
function flowSvg(f) {
  const perRow = window.innerWidth < 760 ? 2 : 4;
  const NW = 132, GAP = 34, PAD = 14, SH = 56, DW = 150, DH = 104, ROWH = 196, RM = 34, NOH = 46;
  const W = perRow * NW + (perRow - 1) * GAP + PAD + RM;
  const rows = Math.ceil(f.steps.length / perRow);
  const H = rows * ROWH - 30;
  const pos = f.steps.map((st, i) => {
    const r = Math.floor(i / perRow), c = i % perRow;
    return { st, i, r, c, cx: PAD + NW / 2 + c * (NW + GAP), cy: 66 + r * ROWH,
      hw: (st.t === 'decision' ? DW : NW) / 2, hh: (st.t === 'decision' ? DH : SH) / 2 };
  });
  const text = (cx, cy, w, h, label, cls) =>
    `<foreignObject x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="flow-text ${cls || ''}">${escHtml(label)}</div></foreignObject>`;
  let shapes = '', lines = '', labels = '';
  pos.forEach((n, i) => {
    const { st, cx, cy } = n;
    if (st.t === 'decision') {
      shapes += `<polygon class="fl-shape fl-decision" points="${cx},${cy - n.hh} ${cx + n.hw},${cy} ${cx},${cy + n.hh} ${cx - n.hw},${cy}"/>` + text(cx, cy, DW - 52, DH - 34, st.label, 'is-d');
    } else {
      const rx = st.t === 'step' ? 10 : SH / 2;
      shapes += `<rect class="fl-shape fl-${st.t}" x="${cx - NW / 2}" y="${cy - SH / 2}" width="${NW}" height="${SH}" rx="${rx}"/>` + text(cx, cy, NW - 20, SH - 8, st.label);
    }
    const nx = pos[i + 1];
    if (nx) {
      const x1 = cx + n.hw, y1 = cy;
      if (nx.r === n.r) {
        lines += `<path class="fl-line" d="M${x1} ${y1} H${nx.cx - nx.hw - 2}" marker-end="url(#fl-arr)"/>`;
        if (st.t === 'decision') labels += `<text class="fl-yes" x="${(x1 + nx.cx - nx.hw) / 2}" y="${cy - 8}" text-anchor="middle">Yes</text>`;
      } else {
        const out = W - 10, midY = cy + 150;
        lines += `<path class="fl-line" d="M${x1} ${y1} H${out} V${midY} H${nx.cx} V${nx.cy - nx.hh - 2}" marker-end="url(#fl-arr)"/>`;
        if (st.t === 'decision') labels += `<text class="fl-yes" x="${x1 + 4}" y="${cy - 8}">Yes</text>`;
      }
    }
    if (st.t === 'decision' && st.no) {
      const ny = cy + n.hh + 30 + NOH / 2;
      lines += `<path class="fl-line is-no" d="M${cx} ${cy + n.hh} V${ny - NOH / 2 - 2}" marker-end="url(#fl-arr)"/>`;
      labels += `<text class="fl-no" x="${cx + 8}" y="${cy + n.hh + 18}">No</text>`;
      shapes += `<rect class="fl-shape fl-alt" x="${cx - NW / 2}" y="${ny - NOH / 2}" width="${NW}" height="${NOH}" rx="10"/>` + text(cx, ny, NW - 16, NOH - 6, st.no, 'is-alt');
      const prev = pos[i - 1];
      if (prev && prev.r === n.r) {
        lines += `<path class="fl-line is-no" d="M${cx - NW / 2} ${ny} H${prev.cx} V${prev.cy + prev.hh + 2}" marker-end="url(#fl-arr)"/>`;
      }
    }
  });
  return `<svg class="flow-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escHtml(f.title)} user flow" preserveAspectRatio="xMinYMin meet">
    <defs><marker id="fl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
    ${lines}${shapes}${labels}</svg>`;
}
