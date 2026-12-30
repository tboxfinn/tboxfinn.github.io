/* ═══════════════════════════════════════════════════════════════════════════
   app.js — Interactive Japanese Vending Machine Portfolio Engine
   Supports:
   - Direct click on glass products OR keypad code (A1–C3) OR physical keyboard
   - Bilingual EN / ES live switcher + Midnight Dark / Koi Washi Light switcher
   - OPEN / BACK Full Showcase Wall + SOCIALS Pop-out Dispenser with Copy combo
   - Dynamic Unity Assets (assets-data.js) & Itch.io Games (games.json)
   - Formspree Contact Form + Mystery Box Gacha + Web Audio subtle tactile SFX
   - Custom events bridging to mascot3d.js (tboxfinn.glb AFK + poke animations!)
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ─────────────── Persistent State ─────────────── */
  const readStore = (k, fb) => { try { return localStorage.getItem(k) || fb; } catch { return fb; } };
  const writeStore = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const state = {
    lang: readStore('tbox_lang', 'en'),
    theme: readStore('tbox_theme', 'dark'),
    sfx: readStore('tbox_sfx', 'on') !== 'off',
    activeCode: 'A1',
    modalOpen: false,
    wallOpen: false,
    socialsOpen: false,
    copyCount: 0,
    itchTab: 'featured',
    itchGames: null,
    assetFilter: '',
    discoveries: new Set(),
    keyBuffer: '',
    keyTimer: null,
    ledIdleIdx: 0,
    ledOverrideUntil: 0,
    lastActivity: Date.now()
  };

  const t = (obj) => {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] ?? obj.en ?? '';
  };
  const ui = () => DATA.ui[state.lang] || DATA.ui.en;
  const getSlot = (code) => DATA.slots.find((s) => s.code === code) || DATA.slots[0];

  /* ─────────────── Subtle Retro Web Audio Synth (zero external audio files!) ─────────────── */
  let audioCtx = null;
  function ensureAudio() {
    if (!state.sfx) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playSfx(kind) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (freq, dur, type = 'triangle', gainVal = 0.06, delay = 0, slideTo = null) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + delay + dur);
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.linearRampToValueAtTime(gainVal, now + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    if (kind === 'key') {
      tone(620, 0.055, 'square', 0.035);
      tone(880, 0.04, 'triangle', 0.03, 0.02);
    } else if (kind === 'dispense') {
      tone(190, 0.11, 'triangle', 0.075, 0, 95);
      tone(523.25, 0.09, 'sine', 0.05, 0.08);
      tone(783.99, 0.13, 'sine', 0.05, 0.15);
    } else if (kind === 'coin') {
      tone(1318.5, 0.09, 'sine', 0.05, 0);
      tone(1975.5, 0.18, 'sine', 0.055, 0.07);
    } else if (kind === 'flap') {
      tone(280, 0.09, 'triangle', 0.055, 0, 440);
    } else if (kind === 'poke') {
      tone(320, 0.06, 'sine', 0.045, 0, 220);
      tone(360, 0.06, 'sine', 0.045, 0.1, 240);
    } else if (kind === 'mascot') {
      tone(520, 0.07, 'sine', 0.05, 0, 740);
      tone(740, 0.09, 'sine', 0.045, 0.06, 980);
    } else if (kind === 'grab') {
      tone(340, 0.065, 'sine', 0.05, 0, 560);
    } else if (kind === 'drop') {
      tone(220, 0.08, 'triangle', 0.06, 0, 110);
    } else if (kind === 'bounce') {
      tone(250, 0.14, 'sine', 0.06, 0, 480);
    } else if (kind === 'dodge') {
      tone(420, 0.07, 'triangle', 0.045, 0, 820);
      tone(780, 0.06, 'sine', 0.035, 0.05, 520);
    }
  }

  /* ─────────────── Mascot Event Bridge ─────────────── */
  function notifyMascot(action, detail = {}) {
    window.dispatchEvent(new CustomEvent('tbox:mascot', { detail: { action, ...detail } }));
  }

  function recordActivity() {
    state.lastActivity = Date.now();
    window.dispatchEvent(new CustomEvent('tbox:activity'));
  }

  /* ─────────────── Discoveries Tracker ─────────────── */
  function unlockDiscovery(key, toastText) {
    if (state.discoveries.has(key)) return;
    state.discoveries.add(key);
    const el = $('#discoveries-count');
    if (el) el.textContent = `${state.discoveries.size}/5`;
    if (toastText) showToast(toastText);
  }

  function showToast(msg) {
    const stack = $('#toast-stack');
    if (!stack) return;
    const d = document.createElement('div');
    d.className = 'toast-msg';
    d.textContent = msg;
    stack.appendChild(d);
    requestAnimationFrame(() => d.classList.add('is-show'));
    setTimeout(() => {
      d.classList.remove('is-show');
      setTimeout(() => d.remove(), 280);
    }, 3000);
  }

  /* ─────────────── LED Dot-Matrix Controller ─────────────── */
  function setLed(text, tone = '', holdMs = 3200) {
    const el = $('#led-text');
    if (!el) return;
    el.textContent = text;
    el.className = 'led-text' + (tone ? ' is-' + tone : '');
    if (holdMs > 0) state.ledOverrideUntil = Date.now() + holdMs;
  }

  function updateClock() {
    const el = $('#led-clock');
    if (!el) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    el.textContent = `${hh}:${mm}`;
  }

  /* ─────────────── Dynamic Mood Color (Atom63) ─────────────── */
  function applyMood(slot) {
    const root = document.documentElement;
    root.style.setProperty('--mood-color', slot.color);
    root.style.setProperty('--mood-glow', slot.glow);
    const rv = $('#readout-val');
    if (rv) rv.textContent = slot.code;
    const dc = $('#dock-code');
    const dt = $('#dock-title');
    if (dc) dc.textContent = slot.code;
    if (dt) dt.textContent = t(slot.title);

    $$('.v-slot').forEach((el) => el.classList.toggle('is-selected', el.dataset.slot === slot.code));
    $$('.key-btn').forEach((el) => el.classList.toggle('is-active', el.dataset.slot === slot.code));
    $$('.q-pill').forEach((el) => el.classList.toggle('is-active', el.dataset.slot === slot.code));
  }

  /* ─────────────── Bounce Letters on Name (Aaron Tran) ─────────────── */
  function initBounceName() {
    const h1 = $('#bounce-name');
    if (!h1) return;
    const name = DATA.profile.name;
    h1.innerHTML = [...name].map((ch) =>
      ch === ' ' ? '<span class="b-sp"></span>' : `<span class="b-ch">${ch}</span>`
    ).join('');
  }

  /* ─────────────── Render Left Editorial Column ─────────────── */
  function renderEditorial() {
    const L = ui();
    document.title = L.pageTitle;
    $('#ui-availability').textContent = L.availability;
    $('#ui-role-headline').textContent = L.roleHeadline;
    $('#ui-role-subline').textContent = L.roleSubline;
    $('#ui-quick-label').textContent = L.sectionQuickPick;
    $('#ui-quick-hint').textContent = L.quickHint;
    $('#ui-view-grid').textContent = L.viewGrid;
    $('#ui-download-cv').textContent = L.downloadCv;
    $('#ui-machine-serial').textContent = L.machineSerial;
    $('#ui-made-in').textContent = L.madeIn;
    $('#ui-btn-open').textContent = state.wallOpen ? L.btnBack : L.btnOpen;
    $('#ui-btn-back').textContent = L.btnBack;
    $('#ui-btn-socials').textContent = L.btnSocials;
    $('#ui-btn-push').textContent = L.btnPush;
    $('#ui-showcase-title').textContent = L.showcaseTitle;
    $('#ui-showcase-sub').textContent = L.showcaseSub;
    $('#ui-modal-prev').textContent = L.modalPrev;
    $('#ui-modal-next').textContent = L.modalNext;

    // Bio rows (Now / Before / Highlights)
    const exp = DATA.experience;
    $('#bio-table').innerHTML = `
      <div class="bio-row">
        <span class="bio-row-label">${L.sectionNow}</span>
        <div class="bio-items">
          ${exp.now.map((item) => `
            <button type="button" class="bio-item" data-open-slot="${item.slot}">
              <span class="bio-badge" style="background:${item.badgeBg};color:${item.badgeFg}">${item.badge}</span>
              <span><span class="bio-org">${item.org}</span> <span class="bio-meta">— ${t(item.role)}</span></span>
            </button>`).join('')}
        </div>
      </div>
      <div class="bio-row">
        <span class="bio-row-label">${L.sectionBefore}</span>
        <div class="bio-items">
          ${exp.before.map((item) => `
            <button type="button" class="bio-item" data-open-slot="${item.slot}">
              <span class="bio-badge" style="background:${item.badgeBg};color:${item.badgeFg}">${item.badge}</span>
              <span><span class="bio-org">${item.org}</span> <span class="bio-meta">— ${t(item.meta)}</span></span>
            </button>`).join('')}
        </div>
      </div>
      <div class="bio-row">
        <span class="bio-row-label">${L.sectionImpact}</span>
        <div class="bio-items">
          ${exp.highlights.map((h) => `
            <button type="button" class="bio-item" data-open-slot="${h.slot}">
              <span class="bio-metric">${h.icon} ${h.metric}</span>
              <span class="bio-meta">${t(h.text)}</span>
            </button>`).join('')}
        </div>
      </div>
    `;

    $$('[data-open-slot]', $('#bio-table')).forEach((btn) => {
      btn.addEventListener('click', () => selectAndOpen(btn.dataset.openSlot, false));
    });

    // Quick Pick Direct Pills
    $('#quick-pills').innerHTML = DATA.slots.map((s) => `
      <button type="button" class="q-pill ${s.code === state.activeCode ? 'is-active' : ''}" data-slot="${s.code}" style="--pill-accent:${s.color}">
        <span class="q-code">${s.code}</span>
        <span>${t(s.title)}</span>
      </button>
    `).join('');

    $$('.q-pill', $('#quick-pills')).forEach((btn) => {
      btn.addEventListener('mouseenter', () => previewSlot(btn.dataset.slot));
      btn.addEventListener('click', () => selectAndOpen(btn.dataset.slot, true));
    });
  }

  /* ─────────────── Render Vending Machine Glass Shelves + Keypad ─────────────── */
  function renderMachine() {
    const shelves = $('#showcase-shelves');
    shelves.innerHTML = DATA.slots.map((s) => `
      <button type="button" class="v-slot ${s.code === state.activeCode ? 'is-selected' : ''}" data-slot="${s.code}" style="--slot-color:${s.color}" role="listitem" aria-label="${s.code}: ${t(s.title)}">
        <div class="v-slot-thumb">
          <img src="${s.thumb}" alt="${t(s.title)}" loading="lazy" />
          <span class="v-slot-jp">${s.jpTag}</span>
        </div>
        <span class="v-slot-title">${t(s.title)}</span>
        <span class="v-slot-foot">
          <span class="v-slot-code">${s.code}</span>
          <span class="v-slot-temp ${s.temp}">${s.priceTag}</span>
        </span>
      </button>
    `).join('');

    $$('.v-slot', shelves).forEach((btn) => {
      btn.addEventListener('mouseenter', () => previewSlot(btn.dataset.slot));
      btn.addEventListener('click', () => selectAndOpen(btn.dataset.slot, true));
    });

    const renderKeypadInto = (container) => {
      if (!container) return;
      container.innerHTML = DATA.slots.map((s) => `
        <button type="button" class="key-btn ${s.code === state.activeCode ? 'is-active' : ''}" data-slot="${s.code}" style="--slot-color:${s.color}" aria-label="Select ${s.code}">
          ${s.code}
        </button>
      `).join('');

      $$('.key-btn', container).forEach((btn) => {
        btn.addEventListener('mouseenter', () => previewSlot(btn.dataset.slot));
        btn.addEventListener('click', () => {
          btn.classList.add('is-pressed');
          setTimeout(() => btn.classList.remove('is-pressed'), 120);
          playSfx('key');
          selectAndOpen(btn.dataset.slot, true);
        });
      });
    };

    renderKeypadInto($('#keypad'));
    renderKeypadInto($('#keypad-rail'));
  }

  /* ─────────────── Render Full Showcase Wall (OPEN view) ─────────────── */
  function renderWall() {
    const L = ui();
    const grid = $('#wall-grid');
    grid.innerHTML = DATA.slots.map((s) => `
      <button type="button" class="wall-card" data-slot="${s.code}" style="--slot-color:${s.color}">
        <div class="wall-card-media">
          <img src="${s.thumb}" alt="${t(s.title)}" loading="lazy" />
          <span class="wall-card-code">${s.code}</span>
        </div>
        <div class="wall-card-body">
          <h3>${t(s.title)}</h3>
          <p>${t(s.tagline)}</p>
          <span class="wall-card-cta">${L.clickToExplore} →</span>
        </div>
      </button>
    `).join('');

    $$('.wall-card', grid).forEach((card) => {
      card.addEventListener('click', () => selectAndOpen(card.dataset.slot, false));
    });
  }

  /* ─────────────── Render Dispensed Socials Cards ─────────────── */
  function socialIconSvg(name) {
    const map = {
      github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.95 10.95 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.07.78 2.15v3.19c0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>',
      linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
      youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.12-2.13C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.57A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.12 2.13c1.88.57 9.38.57 9.38.57s7.5 0 9.38-.57a3 3 0 0 0 2.12-2.13c.35-1.91.5-3.85.5-5.8 0-1.95-.15-3.89-.5-5.8zM9.75 15.5V8.5l6.25 3.5-6.25 3.5z"/></svg>',
      itch: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.13 2.5C1.96 3.2.5 5.14.5 6.45v1.08c0 1.42 1.24 2.67 2.4 2.67 1.38 0 2.52-1.15 2.52-2.5 0 1.35 1.1 2.5 2.48 2.5 1.38 0 2.46-1.15 2.46-2.5 0 1.35 1.15 2.5 2.53 2.5 1.38 0 2.45-1.15 2.45-2.5 0 1.35 1.15 2.5 2.53 2.5 1.38 0 2.5-1.15 2.5-2.5 0 1.35 1.13 2.5 2.49 2.5 1.16 0 2.4-1.25 2.4-2.67V6.45c0-1.31-1.46-3.25-2.63-3.95H3.13zm-.4 8.92v7.88c0 1.26.94 2.2 2.2 2.2h14.14c1.26 0 2.2-.94 2.2-2.2v-7.88c-.75.34-1.56.5-2.38.5-1.32 0-2.5-.55-3.32-1.44-.82.89-1.98 1.44-3.32 1.44-1.34 0-2.52-.55-3.34-1.44-.82.89-1.97 1.44-3.3 1.44-.83 0-1.64-.16-2.4-.5h.22zM9.2 13.5h5.6v1.8h2v2.4h-2.4v-1.2h-4.8v1.2H7.2v-2.4h2v-1.8z"/></svg>',
      mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>'
    };
    return map[name] || '';
  }

  function renderSocials() {
    const L = ui();
    const rots = ['-5deg', '-2deg', '1.5deg', '4deg', '-3deg'];
    const wrap = $('#socials-cards');
    wrap.innerHTML = DATA.profile.socials.map((s, i) => {
      const label = s.copyValue && state.copyCount > 0 ? L.copiedTimes(state.copyCount) : t(s.label);
      if (s.copyValue) {
        return `
          <button type="button" class="social-card" id="social-copy-email" style="--sc-bg:${s.color};--sc-fg:${s.accent};--sc-rot:${rots[i]};transition-delay:${i * 35}ms">
            ${socialIconSvg(s.icon)}
            <span class="social-card-label" id="social-copy-label">${label}</span>
            <span class="social-card-sub">${s.handle}</span>
          </button>`;
      }
      return `
        <a class="social-card" href="${s.url}" target="_blank" rel="noopener noreferrer" style="--sc-bg:${s.color};--sc-fg:${s.accent};--sc-rot:${rots[i]};transition-delay:${i * 35}ms">
          ${socialIconSvg(s.icon)}
          <span class="social-card-label">${label}</span>
          <span class="social-card-sub">${s.handle}</span>
        </a>`;
    }).join('');

    const copyBtn = $('#social-copy-email');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => copyEmail(copyBtn));
    }
  }

  function copyEmail(cardEl) {
    const L = ui();
    const email = DATA.profile.email;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    state.copyCount++;
    playSfx('coin');
    setLed(L.ledCopied, 'green', 3000);
    showToast(L.copiedToast);
    unlockDiscovery('email', state.lang === 'es' ? '📧 Descubrimiento: ¡Correo copiado!' : '📧 Discovery: Email copied!');
    notifyMascot('celebrate', { speech: L.copiedTimes(state.copyCount) });

    const lbl = $('#social-copy-label');
    if (lbl) lbl.textContent = L.copiedTimes(state.copyCount);
    if (cardEl) {
      cardEl.classList.remove('is-copied');
      void cardEl.offsetWidth;
      cardEl.classList.add('is-copied');
    }
  }

  /* ─────────────── Slot Selection & Dispense Flow ─────────────── */
  function previewSlot(code) {
    const slot = getSlot(code);
    setLed(slot.ledText, 'amber', 2200);
    const rv = $('#readout-val');
    if (rv) rv.textContent = slot.code;
  }

  function selectAndOpen(code, withDispenseAnim = true) {
    recordActivity();
    const slot = getSlot(code);
    state.activeCode = slot.code;
    applyMood(slot);
    setLed(slot.ledText, 'amber', 4500);
    closeSocials();

    if (withDispenseAnim) {
      playSfx('dispense');
      const tile = $(`.v-slot[data-slot="${slot.code}"]`);
      if (tile) {
        tile.classList.remove('is-dispensing');
        void tile.offsetWidth;
        tile.classList.add('is-dispensing');
      }
      nudgeMachine();
      notifyMascot('poke', { speech: ui().mascotDispense(slot.code, t(slot.title)) });
    }

    if (slot.code === 'C3') {
      unlockDiscovery('mystery', state.lang === 'es' ? '🎁 Descubrimiento: ¡Caja Misteriosa!' : '🎁 Discovery: Mystery Box!');
    }

    openModal(slot);
    try { history.replaceState(null, '', '#' + slot.code); } catch {}
  }

  function nudgeMachine() {
    const vm = $('#jihanki');
    if (!vm) return;
    vm.classList.remove('is-poked');
    void vm.offsetWidth;
    vm.classList.add('is-poked');
  }

  /* ─────────────── Modal Detail Renderer (Koi Window) ─────────────── */
  function openModal(slot) {
    state.modalOpen = true;
    const modal = $('#slot-modal');
    $('#modal-code-badge').textContent = slot.code;
    $('#modal-code-badge').style.background = slot.color;
    $('#modal-bar-title').textContent = `${t(slot.title)} — ${t(slot.short)}`;

    const body = $('#modal-body');
    if (slot.type === 'project') body.innerHTML = renderProjectDetail(slot);
    else if (slot.type === 'assets') { body.innerHTML = renderAssetsDetail(slot); bindAssetsUI(); }
    else if (slot.type === 'itch') { body.innerHTML = renderItchDetail(slot); loadItchGames(); }
    else if (slot.type === 'about') body.innerHTML = renderAboutDetail();
    else if (slot.type === 'skills') body.innerHTML = renderSkillsDetail();
    else if (slot.type === 'contact') { body.innerHTML = renderContactDetail(); bindContactUI(); }
    else if (slot.type === 'mystery') { body.innerHTML = renderMysteryDetail(); bindMysteryUI(); }

    body.scrollTop = 0;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    state.modalOpen = false;
    const modal = $('#slot-modal');
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // Pause any playing video inside modal
    $$('video', modal).forEach((v) => v.pause());
  }

  function stepSlot(dir) {
    const idx = DATA.slots.findIndex((s) => s.code === state.activeCode);
    const nextIdx = (idx + dir + DATA.slots.length) % DATA.slots.length;
    const nextSlot = DATA.slots[nextIdx];
    playSfx('key');
    if (state.modalOpen) {
      state.activeCode = nextSlot.code;
      applyMood(nextSlot);
      setLed(nextSlot.ledText, 'amber', 3200);
      openModal(nextSlot);
    } else {
      state.activeCode = nextSlot.code;
      applyMood(nextSlot);
      setLed(nextSlot.ledText, 'amber', 3200);
    }
  }

  /* ── Detail Template: Featured Project (A1, A2, B2) ── */
  function renderProjectDetail(slot) {
    const mediaHtml = slot.video
      ? `<video autoplay muted loop playsinline poster="${slot.thumb}"><source src="${slot.video}" type="video/mp4" /></video>`
      : `<img src="${slot.thumb}" alt="${t(slot.title)}" />`;
    const isEs = state.lang === 'es';
    return `
      <div class="detail-hero">
        <div class="detail-media">${mediaHtml}</div>
        <div class="detail-copy">
          <p class="mono-label">${slot.code} // ${t(slot.short)}</p>
          <h2>${t(slot.title)}</h2>
          <p>${t(slot.tagline)}</p>
          ${slot.metric ? `<div class="detail-metric">▸ ${t(slot.metric)}</div>` : ''}
          <div class="detail-tags">${(slot.tags || []).map((tg) => `<span class="d-tag">${tg}</span>`).join('')}</div>
          <div class="editorial-actions" style="margin-top:1.1rem">
            ${slot.cta ? `<a class="btn-koi btn-koi-primary" href="${slot.cta.url}" target="_blank" rel="noopener noreferrer">${t(slot.cta.label)}</a>` : ''}
            ${slot.statusNote ? `<span class="d-tag" style="padding:0.45rem 0.8rem">${t(slot.statusNote)}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="detail-card">
        <p class="mono-label" style="margin-bottom:0.3rem">${isEs ? 'ROL Y PROBLEMA RESUELTO' : 'ROLE & ENGINEERING IMPACT'}</p>
        <h3>${t(slot.role)}</h3>
        <p style="font-size:0.9rem;color:var(--muted);line-height:1.6;margin-bottom:0.9rem">${t(slot.problemSolved)}</p>
        <ul class="detail-list">
          ${t(slot.features).map((f) => `<li>${f}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  /* ── Detail Template: Unity Assets Store (A3 — dynamic from assets-data.js) ── */
  function renderAssetsDetail(slot) {
    const L = ui();
    const list = typeof assetsData !== 'undefined' ? assetsData : [];
    return `
      <div>
        <p class="mono-label">${slot.code} // UNITY ASSET STORE</p>
        <h2 style="font-family:'Fraunces',serif;font-size:clamp(1.5rem,2.6vw,2.1rem);margin:0.2rem 0 0.45rem">${t(slot.title)}</h2>
        <p style="color:var(--muted);font-size:0.92rem;max-width:60ch">${t(slot.tagline)}</p>
      </div>
      <div class="catalog-toolbar">
        <input type="search" class="catalog-search" id="assets-search" value="${state.assetFilter}" placeholder="${L.assetsSearchPlaceholder}" aria-label="${L.assetsSearchPlaceholder}" />
        <span class="mono-label" id="assets-count">${L.assetsCountLabel(list.length)}</span>
      </div>
      <div class="catalog-grid" id="modal-assets-grid"></div>
    `;
  }

  function bindAssetsUI() {
    const list = typeof assetsData !== 'undefined' ? assetsData : [];
    const L = ui();
    const renderCards = (q) => {
      const term = (q || '').trim().toLowerCase();
      const filtered = term
        ? list.filter((a) => (a.title + ' ' + a.description).toLowerCase().includes(term))
        : list;
      const countEl = $('#assets-count');
      if (countEl) countEl.textContent = L.assetsCountLabel(filtered.length);
      const grid = $('#modal-assets-grid');
      if (!grid) return;
      grid.innerHTML = filtered.map((a) => `
        <a class="cat-card" href="${a.link}" target="_blank" rel="noopener noreferrer">
          <div class="cat-thumb"><img src="${a.image}" alt="${a.title}" loading="lazy" /></div>
          <div class="cat-body">
            <h4>${a.title}</h4>
            <p>${a.description}</p>
            <div class="cat-foot">
              <span class="cat-price">${a.price}</span>
              <span>${a.rating} · ${L.assetsViewStore}</span>
            </div>
          </div>
        </a>
      `).join('');
    };
    renderCards(state.assetFilter);
    const input = $('#assets-search');
    if (input) {
      input.addEventListener('input', (e) => {
        state.assetFilter = e.target.value;
        renderCards(state.assetFilter);
      });
    }
  }

  /* ── Detail Template: Itch.io Games (B1 — dynamic from games.json) ── */
  function renderItchDetail(slot) {
    const L = ui();
    return `
      <div>
        <p class="mono-label">${slot.code} // ITCH.IO ARCADE</p>
        <h2 style="font-family:'Fraunces',serif;font-size:clamp(1.5rem,2.6vw,2.1rem);margin:0.2rem 0 0.45rem">${t(slot.title)}</h2>
        <p style="color:var(--muted);font-size:0.92rem;max-width:60ch">${t(slot.tagline)}</p>
      </div>
      <div class="catalog-toolbar">
        <div class="seg-tabs">
          <button type="button" class="seg-tab ${state.itchTab === 'featured' ? 'is-active' : ''}" data-itch-tab="featured">${L.itchFeatured}</button>
          <button type="button" class="seg-tab ${state.itchTab === 'all' ? 'is-active' : ''}" data-itch-tab="all">${L.itchAll}</button>
        </div>
        <a class="btn-koi btn-koi-ghost" style="padding:0.4rem 0.85rem" href="https://tboxfinn.itch.io" target="_blank" rel="noopener noreferrer">tboxfinn.itch.io ↗</a>
      </div>
      <div class="catalog-grid" id="modal-itch-grid">
        <p class="mono-label">${L.itchLoading}</p>
      </div>
    `;
  }

  async function loadItchGames() {
    if (!state.itchGames) {
      try {
        const res = await fetch('games.json');
        if (res.ok) state.itchGames = await res.json();
      } catch (e) {
        console.warn('games.json load fallback:', e);
      }
    }
    const draw = () => {
      const grid = $('#modal-itch-grid');
      if (!grid) return;
      const L = ui();
      const data = state.itchGames;
      const list = data ? (state.itchTab === 'all' ? (data.all_games || data.games || []) : (data.display_games || data.games || [])) : [];
      if (!list.length) {
        grid.innerHTML = `<p class="mono-label">Visit <a href="https://tboxfinn.itch.io" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">tboxfinn.itch.io ↗</a></p>`;
        return;
      }
      grid.innerHTML = list.map((g) => `
        <a class="cat-card" href="${g.url}" target="_blank" rel="noopener noreferrer">
          <div class="cat-thumb">
            ${g.cover_url ? `<img src="${g.cover_url}" alt="${g.title}" loading="lazy" />` : `<div style="height:100%;display:grid;place-items:center;font-size:1.6rem">🎮</div>`}
          </div>
          <div class="cat-body">
            <h4>${g.title}</h4>
            <p>${g.short_text || ''}</p>
            <div class="cat-foot">
              <span>${g.downloads_count ? '⬇ ' + g.downloads_count : 'Free'}</span>
              <span class="cat-price">${L.itchPlay}</span>
            </div>
          </div>
        </a>
      `).join('');
    };

    $$('[data-itch-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.itchTab = btn.dataset.itchTab;
        $$('[data-itch-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.itchTab === state.itchTab));
        playSfx('key');
        draw();
      });
    });
    draw();
  }

  /* ── Detail Template: About & Specs (B3) ── */
  function renderAboutDetail() {
    const isEs = state.lang === 'es';
    const ab = DATA.about;
    return `
      <div class="about-top">
        <img class="about-avatar" src="${ab.photo}" alt="Hugo Valladolid" />
        <div>
          <p class="mono-label">B3 // HUGO.SYS — ${isEs ? 'ESPECIFICACIONES' : 'HARDWARE SPECS'}</p>
          <h2 style="font-family:'Fraunces',serif;font-size:clamp(1.5rem,2.6vw,2.1rem);margin:0.2rem 0 0.65rem">Hugo Valladolid</h2>
          ${ab.bio[state.lang].map((p) => `<p style="color:var(--muted);font-size:0.9rem;line-height:1.6;margin-bottom:0.65rem">${p}</p>`).join('')}
          <div class="editorial-actions" style="margin-top:0.8rem">
            <a class="btn-koi btn-koi-primary" href="${DATA.profile.cvUrl}" download>${ui().downloadCv} ↓</a>
          </div>
        </div>
      </div>

      <div class="detail-card">
        <p class="mono-label" style="margin-bottom:0.5rem">01 // ${isEs ? 'FICHA TÉCNICA' : 'SYSTEM SPECS'}</p>
        <div class="specs-table">
          ${ab.specs[state.lang].map(([k, v]) => `<div class="spec-row"><span>${k}</span><span>${v}</span></div>`).join('')}
        </div>
      </div>

      <div class="detail-card">
        <p class="mono-label" style="margin-bottom:0.5rem">02 // ${isEs ? '3 COSAS EN LAS QUE CREO' : '3 BELIEFS'}</p>
        <ul class="detail-list">
          ${ab.beliefs[state.lang].map((b) => `<li style="font-family:'Fraunces',serif;font-style:italic;font-size:1rem;color:var(--ink)">${b}</li>`).join('')}
        </ul>
      </div>

      <div class="detail-card">
        <p class="mono-label" style="margin-bottom:0.75rem">03 // ${isEs ? 'TRAYECTORIA Y EDUCACIÓN' : 'EXPERIENCE & EDUCATION'}</p>
        <div class="timeline-list">
          ${ab.timeline.map((item) => `
            <div class="tl-item">
              <div>
                <div class="tl-when">${t(item.when)}</div>
                <div class="tl-where">${item.where}</div>
              </div>
              <div>
                <h4>${t(item.title)}</h4>
                <p>${t(item.desc)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ── Detail Template: Skills & Stack (C1) ── */
  function renderSkillsDetail() {
    const isEs = state.lang === 'es';
    const groups = DATA.skills[state.lang];
    return `
      <div>
        <p class="mono-label">C1 // ${isEs ? 'ARSENAL TÉCNICO' : 'TECHNICAL ARSENAL'}</p>
        <h2 style="font-family:'Fraunces',serif;font-size:clamp(1.5rem,2.6vw,2.1rem);margin:0.2rem 0 0.45rem">${isEs ? 'Skills y Herramientas' : 'Skills & Stack'}</h2>
      </div>
      <div class="skills-cols">
        ${groups.map((g) => `
          <div class="skill-card">
            <div class="skill-card-head">
              <h3>${g.group}</h3>
              <span class="mono-label">${g.code}</span>
            </div>
            <ul class="detail-list">
              ${g.items.map((it) => `<li>${it}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ── Detail Template: Contact & FAQ (C2) ── */
  function renderContactDetail() {
    const L = ui();
    const faqs = DATA.faq[state.lang];
    return `
      <div class="contact-grid">
        <div style="display:flex;flex-direction:column;gap:0.9rem">
          <div>
            <p class="mono-label">C2 // ${L.ledSocials}</p>
            <h2 style="font-family:'Fraunces',serif;font-size:clamp(1.5rem,2.5vw,2rem);margin:0.2rem 0 0.45rem">${L.contactTitle}</h2>
            <p style="color:var(--muted);font-size:0.88rem;line-height:1.55">${L.contactSub}</p>
          </div>
          <div class="detail-card" style="display:flex;flex-direction:column;gap:0.65rem">
            <button type="button" class="btn-koi btn-koi-primary" id="modal-copy-email" style="justify-content:center">
              ✉ ${DATA.profile.email}
            </button>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem">
              ${DATA.profile.socials.filter((s) => !s.copyValue).map((s) => `
                <a class="q-pill" href="${s.url}" target="_blank" rel="noopener noreferrer">${t(s.label)} ↗</a>
              `).join('')}
            </div>
          </div>
          <div class="detail-card">
            <p class="mono-label" style="margin-bottom:0.55rem">${L.faqTitle}</p>
            ${faqs.map((f) => `
              <div style="padding:0.5rem 0;border-bottom:1px dashed var(--border)">
                <h4 style="font-family:'Fraunces',serif;font-size:0.92rem;margin-bottom:0.2rem">${f.q}</h4>
                <p style="font-size:0.8rem;color:var(--muted);line-height:1.45">${f.a}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <form class="detail-card contact-form" id="modal-contact-form" action="https://formspree.io/f/mzeprqve" method="POST" accept-charset="utf-8">
          <input type="text" name="_gotcha" style="display:none !important" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <input type="hidden" name="_subject" value="New portfolio message from {{firstName}} {{lastName}}" />
          <div class="form-2col">
            <div class="f-field">
              <label for="f-first">${L.formFirst}</label>
              <input id="f-first" name="firstName" type="text" required />
            </div>
            <div class="f-field">
              <label for="f-last">${L.formLast}</label>
              <input id="f-last" name="lastName" type="text" required />
            </div>
          </div>
          <div class="f-field">
            <label for="f-email">${L.formEmail}</label>
            <input id="f-email" name="email" type="email" required />
          </div>
          <div class="f-field">
            <label for="f-company">${L.formCompany}</label>
            <input id="f-company" name="company" type="text" />
          </div>
          <div class="f-field">
            <label for="f-subject">${L.formSubject}</label>
            <select id="f-subject" name="subject" required>
              <option value="">${L.formSubjectPlaceholder}</option>
              ${L.formSubjects.map((o) => `<option value="${o.v}">${o.l}</option>`).join('')}
            </select>
          </div>
          <div class="f-field">
            <label for="f-message">${L.formMessage}</label>
            <textarea id="f-message" name="message" rows="4" placeholder="${L.formMessagePlaceholder}" required></textarea>
          </div>
          <button type="submit" class="btn-koi btn-koi-primary" style="justify-content:center">${L.formSend} →</button>
        </form>
      </div>
    `;
  }

  function bindContactUI() {
    const copyBtn = $('#modal-copy-email');
    if (copyBtn) copyBtn.addEventListener('click', () => copyEmail(copyBtn));

    const form = $('#modal-contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const L = ui();
      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = L.formSending;
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.reset();
          playSfx('coin');
          showToast('✅ ' + L.formSent);
          notifyMascot('celebrate', { speech: '📬 ' + (state.lang === 'es' ? '¡Enviado!' : 'Sent!') });
        })
        .catch(() => showToast('⚠️ ' + L.formError))
        .finally(() => {
          btn.disabled = false;
          btn.textContent = orig;
        });
    });
  }

  /* ── Detail Template: Mystery Box & 3D Mascot Lab (C3) ── */
  let capsuleIdx = 0;
  function renderMysteryDetail() {
    const L = ui();
    const cap = DATA.mysteryCapsules[capsuleIdx % DATA.mysteryCapsules.length];
    return `
      <div>
        <p class="mono-label">C3 // GACHA &amp; 3D MASCOT LAB</p>
        <h2 style="font-family:'Fraunces',serif;font-size:clamp(1.5rem,2.6vw,2.1rem);margin:0.2rem 0 0.4rem">${L.mysteryTitle}</h2>
        <p style="color:var(--muted);font-size:0.9rem">${L.mysterySub}</p>
      </div>

      <div class="mystery-box-panel">
        <div class="capsule-display" id="capsule-display">
          <span class="capsule-rarity" style="color:${cap.color}">${cap.rarity}</span>
          <h3>${t(cap.title)}</h3>
          <p>${t(cap.body)}</p>
          <div class="editorial-actions" style="margin-top:auto;padding-top:0.8rem">
            <button type="button" class="btn-koi btn-koi-primary" id="btn-roll-capsule">🎲 ${L.mysteryRoll}</button>
            <button type="button" class="btn-koi btn-koi-ghost" id="btn-random-jump">↗ ${L.mysteryRandomSlot}</button>
          </div>
        </div>

        <div class="detail-card" style="display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <p class="mono-label">${L.mysteryMascotLab}</p>
            <p style="font-size:0.82rem;color:var(--muted);margin-top:0.3rem">
              ${L.mascotDragHint}
            </p>
            <div class="mascot-lab-btns">
              <button type="button" class="q-pill" data-m-act="wave">👋 ${L.mascotActions.wave}</button>
              <button type="button" class="q-pill" data-m-act="poke">👉 ${L.mascotActions.poke}</button>
              <button type="button" class="q-pill" data-m-act="fist">✊ ${L.mascotActions.fist}</button>
              <button type="button" class="q-pill" data-m-act="celebrate">🎉 ${L.mascotActions.jump}</button>
              <button type="button" class="q-pill" data-m-act="sleep">💤 ${L.mascotActions.sleep}</button>
              <button type="button" class="q-pill" data-m-act="home">↩ ${L.mascotActions.home}</button>
            </div>
          </div>
          <div style="margin-top:1rem;padding-top:0.75rem;border-top:1px dashed var(--border);display:flex;justify-content:space-between;align-items:center">
            <span class="mono-label">${L.mysteryDiscoveries}</span>
            <strong style="font-family:'Silkscreen',monospace;color:var(--accent)">${state.discoveries.size} / 5</strong>
          </div>
        </div>
      </div>
    `;
  }

  function bindMysteryUI() {
    const roll = $('#btn-roll-capsule');
    if (roll) {
      roll.addEventListener('click', () => {
        capsuleIdx = (capsuleIdx + 1) % DATA.mysteryCapsules.length;
        playSfx('coin');
        openModal(getSlot('C3'));
      });
    }
    const rnd = $('#btn-random-jump');
    if (rnd) {
      rnd.addEventListener('click', () => {
        const pool = DATA.slots.filter((s) => s.code !== 'C3');
        const pick = pool[Math.floor(Math.random() * pool.length)];
        selectAndOpen(pick.code, true);
      });
    }
    $$('[data-m-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.mAct;
        playSfx('mascot');
        closeModal();
        setTimeout(() => {
          if (act === 'poke') nudgeMachine();
          notifyMascot(act);
        }, 220);
      });
    });
  }

  /* ─────────────── OPEN / BACK Showcase Wall & SOCIALS Flap ─────────────── */
  function toggleWall(force) {
    recordActivity();
    state.wallOpen = typeof force === 'boolean' ? force : !state.wallOpen;
    closeSocials();
    $('#stage-panel').classList.toggle('is-wall-open', state.wallOpen);
    $('#showcase-wall').setAttribute('aria-hidden', String(!state.wallOpen));
    $('#dock-grid').classList.toggle('is-active', state.wallOpen);
    $('#ui-btn-open').textContent = state.wallOpen ? ui().btnBack : ui().btnOpen;
    window.dispatchEvent(new CustomEvent('tbox:overlay', { detail: { wall: state.wallOpen, socials: state.socialsOpen } }));
    playSfx('flap');
    setLed(state.wallOpen ? ui().ledOpen : ui().ledIdle[0], 'amber', 2400);
  }

  function openSocials() {
    recordActivity();
    if (state.wallOpen) toggleWall(false);
    state.socialsOpen = true;
    $('#machine-cluster').classList.add('is-socials-open');
    $('#socials-tray').classList.add('is-open');
    $('#socials-tray').setAttribute('aria-hidden', 'false');
    $('#btn-socials-flap').setAttribute('aria-expanded', 'true');
    window.dispatchEvent(new CustomEvent('tbox:overlay', { detail: { wall: state.wallOpen, socials: true } }));
    playSfx('flap');
    setLed(ui().ledSocials, 'pink', 4000);
    unlockDiscovery('socials', state.lang === 'es' ? '⚡ Descubrimiento: ¡Compuerta de redes!' : '⚡ Discovery: Socials dispenser!');
  }

  function closeSocials() {
    state.socialsOpen = false;
    $('#machine-cluster').classList.remove('is-socials-open');
    $('#socials-tray').classList.remove('is-open');
    $('#socials-tray').setAttribute('aria-hidden', 'true');
    $('#btn-socials-flap').setAttribute('aria-expanded', 'false');
    window.dispatchEvent(new CustomEvent('tbox:overlay', { detail: { wall: state.wallOpen, socials: false } }));
  }

  /* ─────────────── Theme, Language & SFX Toggles ─────────────── */
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    writeStore('tbox_theme', theme);
    window.dispatchEvent(new CustomEvent('tbox:theme', { detail: theme }));
  }

  function applyLang(lang) {
    state.lang = lang;
    document.documentElement.setAttribute('lang', lang);
    writeStore('tbox_lang', lang);
    renderEditorial();
    renderMachine();
    renderWall();
    renderSocials();
    applyMood(getSlot(state.activeCode));
    if (state.modalOpen) openModal(getSlot(state.activeCode));
    window.dispatchEvent(new CustomEvent('tbox:lang', { detail: lang }));
  }

  function applySfx(on) {
    state.sfx = on;
    writeStore('tbox_sfx', on ? 'on' : 'off');
    $('#dock-sfx').classList.toggle('is-sfx-on', on);
  }

  /* ─────────────── Physical Keyboard Support (A1–C3, 1–9, Arrows, Esc) ─────────────── */
  function bindKeyboard() {
    const numMap = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'];
    document.addEventListener('keydown', (e) => {
      recordActivity();
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (state.modalOpen) closeModal();
        else if (state.socialsOpen) closeSocials();
        else if (state.wallOpen) toggleWall(false);
        return;
      }
      if (e.key === 'ArrowRight') { stepSlot(1); return; }
      if (e.key === 'ArrowLeft') { stepSlot(-1); return; }

      const k = e.key.toUpperCase();
      if (k >= '1' && k <= '9' && !state.keyBuffer) {
        selectAndOpen(numMap[Number(k) - 1], true);
        return;
      }
      if (k === 'A' || k === 'B' || k === 'C') {
        state.keyBuffer = k;
        playSfx('key');
        setLed(`${k}_`, 'amber', 2000);
        clearTimeout(state.keyTimer);
        state.keyTimer = setTimeout(() => { state.keyBuffer = ''; }, 1800);
        return;
      }
      if (state.keyBuffer && (k === '1' || k === '2' || k === '3')) {
        const code = state.keyBuffer + k;
        state.keyBuffer = '';
        clearTimeout(state.keyTimer);
        unlockDiscovery('keyboard', state.lang === 'es' ? '⌨️ Descubrimiento: ¡Atajo de teclado!' : '⌨️ Discovery: Keyboard ninja!');
        selectAndOpen(code, true);
      }
    });
  }

  /* ─────────────── Deep-Link Hash Routing ─────────────── */
  function handleHashRoute() {
    const raw = (location.hash || '').replace('#', '').trim().toLowerCase();
    if (!raw) return;
    if (raw === 'open' || raw === 'showcase') { toggleWall(true); return; }
    if (raw === 'socials') { openSocials(); return; }
    const aliases = {
      a1: 'A1', 'mutant-wastelands': 'A1', projects: 'A1',
      a2: 'A2', dig: 'A2',
      a3: 'A3', assets: 'A3',
      b1: 'B1', itch: 'B1', games: 'B1',
      b2: 'B2', pacomixtle: 'B2',
      b3: 'B3', about: 'B3', specs: 'B3',
      c1: 'C1', skills: 'C1',
      c2: 'C2', contact: 'C2',
      c3: 'C3', mystery: 'C3'
    };
    const code = aliases[raw];
    if (code) setTimeout(() => selectAndOpen(code, false), 120);
  }

  /* ─────────────── Wire All Events & Boot ─────────────── */
  function init() {
    initBounceName();
    applyTheme(state.theme);
    applySfx(state.sfx);
    applyLang(state.lang);

    // Theme & Language toggles
    $('#theme-toggle').addEventListener('click', () => {
      playSfx('key');
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
    $('#lang-toggle').addEventListener('click', () => {
      playSfx('key');
      applyLang(state.lang === 'en' ? 'es' : 'en');
    });

    // Machine primary buttons
    $('#btn-machine-open').addEventListener('click', () => toggleWall());
    $('#btn-open-showcase-left').addEventListener('click', () => toggleWall(true));
    $('#btn-wall-back').addEventListener('click', () => toggleWall(false));
    $('#btn-socials-flap').addEventListener('click', () => state.socialsOpen ? closeSocials() : openSocials());
    $('#btn-socials-close').addEventListener('click', closeSocials);

    const triggerSurprise = () => {
      playSfx('coin');
      setLed(ui().ledSurprise, 'pink', 2500);
      nudgeMachine();
      const pool = DATA.slots;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      setTimeout(() => selectAndOpen(pick.code, true), 180);
    };
    $('#btn-surprise').addEventListener('click', triggerSurprise);
    $('#btn-wall-surprise').addEventListener('click', triggerSurprise);
    $('#coin-slot').addEventListener('click', () => {
      playSfx('coin');
      nudgeMachine();
      setLed('+1 CREDIT ¥100', 'green', 2400);
      notifyMascot('celebrate', { speech: state.lang === 'es' ? '🪙 ¡Moneda aceptada!' : '🪙 Coin accepted!' });
      unlockDiscovery('coin', state.lang === 'es' ? '🪙 Descubrimiento: ¡Insertaste moneda!' : '🪙 Discovery: Inserted a coin!');
    });

    // Dock controls
    $('#dock-prev').addEventListener('click', () => stepSlot(-1));
    $('#dock-next').addEventListener('click', () => stepSlot(1));
    $('#dock-current').addEventListener('click', () => selectAndOpen(state.activeCode, true));
    $('#dock-grid').addEventListener('click', () => toggleWall());
    $('#dock-specs').addEventListener('click', () => selectAndOpen('B3', true));
    $('#dock-sfx').addEventListener('click', () => {
      applySfx(!state.sfx);
      if (state.sfx) playSfx('key');
    });

    // Modal controls
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal-close-dot').addEventListener('click', closeModal);
    $('#modal-prev').addEventListener('click', () => stepSlot(-1));
    $('#modal-next').addEventListener('click', () => stepSlot(1));
    $('#slot-modal').addEventListener('click', (e) => {
      if (e.target === $('#slot-modal')) closeModal();
    });

    // Discoveries chip opens Mystery Box
    $('#btn-discoveries-chip').addEventListener('click', () => selectAndOpen('C3', true));

    // Listen for Mascot AFK poke hitting the machine!
    window.addEventListener('tbox:machine-poked', () => {
      nudgeMachine();
      playSfx('poke');
      setLed(ui().ledAfk, 'amber', 3000);
    });
    window.addEventListener('tbox:mascot-clicked', () => {
      playSfx('mascot');
      unlockDiscovery('mascot', state.lang === 'es' ? '📦 Descubrimiento: ¡Saludaste a Tboxfinn!' : '📦 Discovery: High-fived Tboxfinn!');
    });
    window.addEventListener('tbox:mascot-grab', () => playSfx('grab'));
    window.addEventListener('tbox:mascot-drop', () => playSfx('drop'));
    window.addEventListener('tbox:mascot-bounce', () => playSfx('bounce'));
    window.addEventListener('tbox:mascot-dodge', () => playSfx('dodge'));

    // Track general pointer/scroll activity for AFK timer
    ['pointerdown', 'pointermove', 'wheel'].forEach((ev) => {
      window.addEventListener(ev, recordActivity, { passive: true });
    });

    // Live clock + idle LED ticker
    updateClock();
    setInterval(updateClock, 15000);
    setInterval(() => {
      if (Date.now() < state.ledOverrideUntil) return;
      const msgs = ui().ledIdle;
      state.ledIdleIdx = (state.ledIdleIdx + 1) % msgs.length;
      setLed(msgs[state.ledIdleIdx], '', 0);
    }, 3600);

    bindKeyboard();
    handleHashRoute();
    window.addEventListener('hashchange', handleHashRoute);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
