(function () {
  'use strict';

  // ── Single instance guard ─────────────────────────────────
  if (window.__frogInvasion) return;
  window.__frogInvasion = true;

  let spawning = false;

  // ── Frog URLs (grabbed once safely) ──────────────────────
  let FROG_URLS = [];
  try {
    FROG_URLS = Array.from({ length: 8 }, (_, i) =>
      chrome.runtime.getURL(`frog${i + 1}.png`)
    );
  } catch (_) {}

  function randomFrogUrl() {
    return FROG_URLS[Math.floor(Math.random() * FROG_URLS.length)];
  }

  // ── Styles ────────────────────────────────────────────────
  if (!document.getElementById('__frog_styles__')) {
    const s = document.createElement('style');
    s.id = '__frog_styles__';
    s.textContent = `
      @keyframes frogBounceIn {
        0%   { transform: scale(0.2) rotate(var(--rot)); }
        55%  { transform: scale(1.15) rotate(var(--rot)); }
        75%  { transform: scale(0.92) rotate(var(--rot)); }
        100% { transform: scale(1) rotate(var(--rot)); }
      }
      .frog-img {
        position: fixed;
        pointer-events: none;
        user-select: none;
        z-index: 2147483646;
        opacity: 1;
        animation: frogBounceIn 0.4s cubic-bezier(0.22,0.61,0.36,1) forwards;
      }
    `;
    document.documentElement.appendChild(s);
  }

  // ── Spawn ONE frog ────────────────────────────────────────
  function spawnFrog() {
    if (!spawning || !FROG_URLS.length) return;
    const size = Math.floor(Math.random() * 81) + 150;
    const rot  = Math.floor(Math.random() * 360);
    const left = Math.floor(Math.random() * Math.max(window.innerWidth  - size, 1));
    const top  = Math.floor(Math.random() * Math.max(window.innerHeight - size, 1));
    const img  = document.createElement('img');
    img.className  = 'frog-img';
    img.src        = randomFrogUrl();
    img.width      = size;
    img.height     = size;
    img.style.left = `${left}px`;
    img.style.top  = `${top}px`;
    img.style.setProperty('--rot', `${rot}deg`);
    document.documentElement.appendChild(img);
  }

  function clearFrogs() {
    document.querySelectorAll('.frog-img').forEach(el => el.remove());
  }

  // ── Enable / Disable ──────────────────────────────────────
  function enable() {
    spawning = true;
    localStorage.setItem('__frog_enabled__', '1');
  }

  function disable() {
    spawning = false;
    clearFrogs();
    localStorage.setItem('__frog_enabled__', '0');
    try { chrome.storage.local.set({ frogEnabled: false }); } catch (_) {}
  }

  // ── Click → ONE frog ─────────────────────────────────────
  document.addEventListener('click', () => {
    if (!spawning) return;
    requestAnimationFrame(spawnFrog);
  }, true);

  // ── Shift+F → stop completely ─────────────────────────────
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F' && e.shiftKey && !e.ctrlKey && !e.altKey) {
      disable();
    }
  }, true);

  // ── Listen for enable event from popup ────────────────────
  window.addEventListener('__frog_enable__', enable);

  // ── Auto-start: check localStorage on every page load ────
  // localStorage is per-origin but this runs on ALL urls,
  // so we use chrome.storage as the cross-origin source of truth
  try {
    chrome.storage.local.get('frogEnabled', (data) => {
      if (data.frogEnabled) enable();
    });
  } catch (_) {
    // fallback to localStorage if chrome API is unavailable
    if (localStorage.getItem('__frog_enabled__') === '1') enable();
  }

})();