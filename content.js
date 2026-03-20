(function () {
  'use strict';

  if (window.__frogInvasionInitialized) {
    window.__frogInvasionSpawning = true;
    return;
  }

  window.__frogInvasionInitialized = true;
  window.__frogInvasionSpawning = false;

  /* ── Frog URLs (grabbed once safely) ───────────────────── */
  let FROG_URLS = [];
  try {
    FROG_URLS = Array.from({ length: 8 }, (_, i) =>
      chrome.runtime.getURL(`frog${i + 1}.png`)
    );
  } catch (e) {}

  function randomFrogUrl() {
    return FROG_URLS[Math.floor(Math.random() * FROG_URLS.length)];
  }

  /* ── Inject styles once ─────────────────────────────────── */
  if (!document.getElementById('__frog_styles__')) {
    const style = document.createElement('style');
    style.id = '__frog_styles__';
    style.textContent = `
      @keyframes frogBounceIn {
        0%   { opacity: 1; transform: scale(0.2) rotate(var(--rot)); }
        55%  { opacity: 1; transform: scale(1.15) rotate(var(--rot)); }
        75%  { opacity: 1; transform: scale(0.92) rotate(var(--rot)); }
        100% { opacity: 1; transform: scale(1) rotate(var(--rot)); }
      }
      .frog-invasion-img {
        position: fixed;
        pointer-events: none;
        user-select: none;
        z-index: 2147483646;
        opacity: 1;
        animation: frogBounceIn 0.4s cubic-bezier(0.22, 0.61, 0.36, 1) forwards;
      }
    `;
    document.documentElement.appendChild(style);
  }

  /* ── Spawn a frog ───────────────────────────────────────── */
  function spawnFrog() {
    if (!window.__frogInvasionSpawning || !FROG_URLS.length) return;

    const size = Math.floor(Math.random() * 81) + 150;
    const rot  = Math.floor(Math.random() * 360);
    const left = Math.floor(Math.random() * Math.max(window.innerWidth  - size, 1));
    const top  = Math.floor(Math.random() * Math.max(window.innerHeight - size, 1));

    const img = document.createElement('img');
    img.className  = 'frog-invasion-img';
    img.src        = randomFrogUrl();
    img.width      = size;
    img.height     = size;
    img.style.left = `${left}px`;
    img.style.top  = `${top}px`;
    img.style.setProperty('--rot', `${rot}deg`);
    document.documentElement.appendChild(img);
  }

  /* ── Clear all frogs ────────────────────────────────────── */
  function clearAllFrogs() {
    document.querySelectorAll('.frog-invasion-img').forEach(el => el.remove());
  }

  /* ── Enable ─────────────────────────────────────────────── */
  function enable() {
    window.__frogInvasionSpawning = true;
    localStorage.setItem('__frog_invasion_enabled__', 'true');
  }

  /* ── Disable ────────────────────────────────────────────── */
  function disable() {
    window.__frogInvasionSpawning = false;
    clearAllFrogs();
    localStorage.setItem('__frog_invasion_enabled__', 'false');
  }

  /* ── Click → spawn ──────────────────────────────────────── */
  document.addEventListener('click', () => {
    if (!window.__frogInvasionSpawning) return;
    requestAnimationFrame(() => spawnFrog());
  }, true);

  /* ── Shift+F → stop ─────────────────────────────────────── */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F' && e.shiftKey && !e.ctrlKey && !e.altKey) {
      disable();
    }
  }, true);

  /* ── Listen for enable/disable messages from background ─── */
  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    if (e.data === '__frog_enable__')  enable();
    if (e.data === '__frog_disable__') disable();
  });

  /* ── On page load: check localStorage ──────────────────── */
  if (localStorage.getItem('__frog_invasion_enabled__') === 'true') {
    enable();
  }

})();