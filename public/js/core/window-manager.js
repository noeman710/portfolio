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


/* FigJam-style flow with two lanes (user step on top, page response below), emotion chips,
   numbered pain points, Yes/No branches that loop back */
function flowSvg(f) {
  const narrow = window.innerWidth < 760;
  const order = narrow ? [2, 3, 4] : [4, 3, 2];
  const clash = (n) => f.steps.some((st, i) => st.t === 'decision' && st.no && i > 0 && i % n === 0);
  const perRow = order.find((n) => !clash(n)) || order[0];
  const NW = perRow === 3 ? 114 : 132, GAP = perRow === 3 ? 26 : 34, PAD = 14, RM = 34;
  const SH = 56, DW = perRow === 3 ? 136 : 150, DH = 104, NOH = 46, SYSH = 46;
  const W = perRow * NW + (perRow - 1) * GAP + PAD + RM;
  const rows = Math.ceil(f.steps.length / perRow);
  const hasNoRow = (r) => f.steps.slice(r * perRow, r * perRow + perRow).some((st) => st.t === 'decision' && st.no);
  const rowCy = []; let y = 0;
  for (let r = 0; r < rows; r++) { y += hasNoRow(r) ? NOH + 34 : 12; rowCy.push(y + 52); y = rowCy[r] + 120 + 30; }
  const H = y - 14;
  let pn = 0;
  const pos = f.steps.map((st, i) => {
    const r = Math.floor(i / perRow), c = i % perRow, dec = st.t === 'decision';
    return { st, i, r, c, cx: PAD + NW / 2 + c * (NW + GAP), cy: rowCy[r], hw: (dec ? DW : NW) / 2, hh: (dec ? DH : SH) / 2, pain: st.pain ? ++pn : 0 };
  });
  const text = (cx, cy, w, h, label, cls) =>
    `<foreignObject x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="flow-text ${cls || ''}">${escHtml(label)}</div></foreignObject>`;
  const FACE = { u: '🙂', f: '😐', d: '😟' };
  let shapes = '', lines = '', labels = '', chips = '';
  pos.forEach((n, i) => {
    const { st, cx, cy } = n;
    if (st.t === 'decision') {
      shapes += `<polygon class="fl-shape fl-decision" points="${cx},${cy - n.hh} ${cx + n.hw},${cy} ${cx},${cy + n.hh} ${cx - n.hw},${cy}"/>` + text(cx, cy, DW - 56, DH - 36, st.label, 'is-d');
    } else {
      shapes += `<rect class="fl-shape fl-${st.t}" x="${cx - NW / 2}" y="${cy - SH / 2}" width="${NW}" height="${SH}" rx="${st.t === 'step' ? 10 : SH / 2}"/>` + text(cx, cy, NW - 20, SH - 8, st.label);
    }
    /* page lane */
    if (st.sys) {
      const sy = cy + n.hh + 22;
      lines += `<path class="fl-line is-sys" d="M${cx} ${cy + n.hh} V${sy - 1}"/>`;
      shapes += `<rect class="fl-shape fl-sys" x="${cx - NW / 2}" y="${sy}" width="${NW}" height="${SYSH}" rx="8"/>` + text(cx, sy + SYSH / 2, NW - 14, SYSH - 6, st.sys, 'is-sys');
    }
    /* emotion chip and pain badge */
    const mx = st.t === 'decision' ? cx - n.hw + 4 : cx - NW / 2 + 2, my = st.t === 'decision' ? cy : cy - SH / 2 + 2;
    if (st.mood) chips += `<g class="fl-mood is-${st.mood}"><circle cx="${mx}" cy="${my}" r="10"/><text x="${mx}" y="${my + 4}" text-anchor="middle">${FACE[st.mood]}</text></g>`;
    if (n.pain) {
      const px = st.t === 'decision' ? cx + n.hw * 0.52 : cx + NW / 2 - 2, py = st.t === 'decision' ? cy - n.hh * 0.48 : cy - SH / 2 + 2;
      chips += `<g class="fl-pain"><circle cx="${px}" cy="${py}" r="10"/><text x="${px}" y="${py + 4}" text-anchor="middle">${n.pain}</text></g>`;
    }
    const nx = pos[i + 1];
    if (nx) {
      const x1 = cx + n.hw;
      if (nx.r === n.r) {
        lines += `<path class="fl-line" d="M${x1} ${cy} H${nx.cx - nx.hw - 2}" marker-end="url(#fl-arr)"/>`;
        if (st.t === 'decision') labels += `<text class="fl-yes" x="${(x1 + nx.cx - nx.hw) / 2}" y="${cy - 8}" text-anchor="middle">Yes</text>`;
      } else {
        const out = W - 10, midY = cy + 120 + 14;
        lines += `<path class="fl-line" d="M${x1} ${cy} H${out} V${midY} H${nx.cx} V${nx.cy - nx.hh - 2}" marker-end="url(#fl-arr)"/>`;
        if (st.t === 'decision') labels += `<text class="fl-yes" x="${x1 + 4}" y="${cy - 8}">Yes</text>`;
      }
    }
    if (st.t === 'decision' && st.no) {
      const ny = cy - n.hh - 30 - NOH / 2;
      lines += `<path class="fl-line is-no" d="M${cx} ${cy - n.hh} V${ny + NOH / 2 + 2}" marker-end="url(#fl-arr)"/>`;
      labels += `<text class="fl-no" x="${cx + 8}" y="${cy - n.hh - 10}">No</text>`;
      shapes += `<rect class="fl-shape fl-alt" x="${cx - NW / 2}" y="${ny - NOH / 2}" width="${NW}" height="${NOH}" rx="10"/>` + text(cx, ny, NW - 16, NOH - 6, st.no, 'is-alt');
      const prev = pos[i - 1];
      if (prev && prev.r === n.r) lines += `<path class="fl-line is-no" d="M${cx - NW / 2} ${ny} H${prev.cx + (prev.c === 0 && prev.r > 0 ? 34 : 0)} V${prev.cy - prev.hh - 2}" marker-end="url(#fl-arr)"/>`;
    }
  });
  const svg = `<svg class="flow-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escHtml(f.title)} user flow" preserveAspectRatio="xMinYMin meet">
    <defs><marker id="fl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
    ${lines}${shapes}${labels}${chips}</svg>`;
  const pains = pos.filter((n) => n.pain).map((n) => `<li><b>${n.pain}</b><span><em>Pain point:</em> ${escHtml(n.st.pain.text)} <em>Design response:</em> ${escHtml(n.st.pain.fix)}</span></li>`).join('');
  return `<div class="flow-legend"><span><i class="lg-user"></i>User step</span><span><i class="lg-sys"></i>Page response</span><span><i class="lg-mood">🙂😐😟</i>Feeling</span><span><i class="lg-pain">1</i>Pain point</span></div>
    ${svg}
    ${f.insight ? `<p class="flow-insight"><strong>Takeaway.</strong> ${escHtml(f.insight)}</p>` : ''}
    ${pains ? `<ol class="flow-pains">${pains}</ol>` : ''}
    ${f.basis ? `<p class="flow-basis">${escHtml(f.basis)}</p>` : ''}`;
}
