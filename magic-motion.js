/* Magiczna Kraina Nauki 10.0 — multimedia without disturbing lesson logic.
   Decorative animation, child-friendly tactile feedback and optional sound. */
(() => {
  'use strict';
  const app = document.getElementById('app');
  if (!app) return;

  const STORAGE_KEY = 'mkn10-motion-off';
  const reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
  let manuallyOff = false;
  try { manuallyOff = localStorage.getItem(STORAGE_KEY) === '1'; } catch (_) {}
  let audioContext = null;
  let lastSuccessAt = 0;
  let lastTapAt = 0;
  let scheduled = false;
  const rewardedElements = new WeakSet();
  const colors = ['#ffcc58','#ff75b1','#8a78fa','#63d7fc','#66e4b7','#ffffff'];
  const sceneMarkup = [
    '<span class="magic-cloud magic-cloud-a">☁️</span>',
    '<span class="magic-cloud magic-cloud-b">☁️</span>',
    '<span class="magic-sun">☀️</span>',
    '<span class="magic-star magic-star-a">✦</span>',
    '<span class="magic-star magic-star-b">✧</span>',
    '<span class="magic-bubble magic-bubble-a"></span>',
    '<span class="magic-bubble magic-bubble-b"></span>',
    '<span class="magic-rainbow">🌈</span>',
    '<span class="magic-rocket">🚀</span>',
    '<span class="magic-friend">🦊</span>'
  ].join('');

  const isAllowed = () => !manuallyOff && !reducedQuery.matches && !document.body.classList.contains('reduce-motion');
  const canPlaySound = () => isAllowed() && document.body.classList.contains('magic-sound-on');

  function syncMotion() {
    document.body.classList.toggle('magic-motion-off', manuallyOff);
    const allowed = isAllowed();
    app.querySelectorAll('.magic-motion-switch').forEach(button => {
      button.setAttribute('aria-pressed', String(allowed));
      button.setAttribute('aria-label', allowed ? 'Wyłącz animacje' : 'Włącz animacje');
      const icon = button.querySelector('.magic-motion-icon');
      const label = button.querySelector('.magic-motion-label');
      if (icon && icon.textContent !== (allowed ? '✨' : '🌙')) icon.textContent = allowed ? '✨' : '🌙';
      if (label && label.textContent !== (allowed ? 'Animacje: WŁ.' : 'Animacje: WYŁ.')) label.textContent = allowed ? 'Animacje: WŁ.' : 'Animacje: WYŁ.';
      const locked = reducedQuery.matches || document.body.classList.contains('reduce-motion');
      button.disabled = locked;
      button.title = locked ? 'Animacje wyłączone w ustawieniach urządzenia lub profilu dziecka' : 'Włącz lub wyłącz ruchome efekty';
    });
  }

  function addSwitch(parent) {
    if (!parent || parent.querySelector('.magic-motion-switch')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'magic-motion-switch';
    button.innerHTML = '<span class="magic-motion-icon" aria-hidden="true">✨</span><span class="magic-motion-label">Animacje: WŁ.</span>';
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (reducedQuery.matches || document.body.classList.contains('reduce-motion')) return;
      manuallyOff = !manuallyOff;
      try { localStorage.setItem(STORAGE_KEY, manuallyOff ? '1' : '0'); } catch (_) {}
      syncMotion();
    });
    parent.appendChild(button);
  }

  function addScene(target, kind) {
    if (!target || target.querySelector('.magic-sky')) return;
    const scene = document.createElement('div');
    scene.className = 'magic-sky magic-sky--' + kind;
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = sceneMarkup;
    target.insertBefore(scene, target.firstChild);
  }

  function buildSchoolBrand() {
    const logo = app.querySelector('.r92-logo');
    if (!logo || logo.querySelector('.magic-brand-mark')) return;
    const brand = document.createElement('div');
    brand.className = 'magic-brand-mark';
    brand.innerHTML = '<span class="magic-brand-fox" aria-hidden="true">🦊</span><strong>Magiczna<br>Kraina Nauki<small>ODKRYWAJ • BAW SIĘ • UCZ</small></strong>';
    logo.appendChild(brand);
  }

  function enhanceSchool() {
    const banner = app.querySelector('.r92-banner');
    if (!banner) return;
    addScene(banner, 'school');
    addSwitch(banner);
    if (!banner.querySelector('.magic-banner-copy')) {
      const copy = document.createElement('div');
      copy.className = 'magic-banner-copy';
      copy.innerHTML = '<span class="magic-mini-tag">🌟 AKADEMIA ODKRYWCÓW</span><h2>Witaj w świecie przygód!</h2><p>Każdy dzień to nowa supermoc do odkrycia.</p>';
      banner.appendChild(copy);
    }
    buildSchoolBrand();
  }

  function enhancePreschool() {
    const hero = app.querySelector('.presc-adventure-hero');
    if (hero) addScene(hero, 'preschool');
    addSwitch(app.querySelector('.presc-header-actions'));
  }

  function enhanceAccess() {
    addScene(app.querySelector('.nova-access-showcase'), 'access');
  }

  function sound(freq, duration, volume, type = 'sine', startDelay = 0) {
    if (!canPlaySound()) return;
    try {
      if (!audioContext) return;
      const start = audioContext.currentTime + startDelay;
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + .018);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(start); osc.stop(start + duration + .015);
    } catch (_) { /* Audio is a bonus; do not interrupt the game. */ }
  }

  function unlockAudio() {
    if (!canPlaySound() || audioContext) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (Context) audioContext = new Context();
    } catch (_) {}
  }

  function tapParticles(x, y) {
    if (!isAllowed()) return;
    const directions = [[-18,-25],[25,-18],[-28,14],[22,23]];
    for (let i = 0; i < directions.length; i++) {
      const bit = document.createElement('span');
      bit.className = 'magic-tap-particle';
      bit.textContent = i % 2 ? '✦' : '✧';
      bit.setAttribute('aria-hidden','true');
      bit.style.left = x + 'px'; bit.style.top = y + 'px';
      bit.style.color = colors[i];
      bit.style.setProperty('--tx',directions[i][0]+'px');
      bit.style.setProperty('--ty',directions[i][1]+'px');
      document.body.appendChild(bit);
      window.setTimeout(() => bit.remove(), 750);
    }
  }

  function celebrate(target) {
    if (!isAllowed()) return;
    const now = Date.now();
    if (now - lastSuccessAt < 1600) return;
    lastSuccessAt = now;
    const bounds = target.getBoundingClientRect();
    const cx = Math.max(50, Math.min(window.innerWidth-50, bounds.left + bounds.width/2));
    const cy = Math.max(65, Math.min(window.innerHeight-65, bounds.top + Math.min(bounds.height, 130)/2));
    const layer = document.createElement('div');
    layer.className = 'magic-confetti-layer';
    layer.setAttribute('aria-hidden','true');
    for (let i = 0; i < 32; i++) {
      const piece = document.createElement('i');
      const a = i * Math.PI * 2 / 32;
      const dist = 80 + (i % 5) * 23;
      piece.style.setProperty('--x', cx+'px');
      piece.style.setProperty('--y', cy+'px');
      piece.style.setProperty('--dx', Math.round(Math.cos(a)*dist)+'px');
      piece.style.setProperty('--dy', Math.round(Math.sin(a)*dist+125)+'px');
      piece.style.setProperty('--turn',((i%2 ? -1 : 1)*(240+i*17))+'deg');
      piece.style.setProperty('--c',colors[i%colors.length]);
      piece.style.setProperty('--delay',(i%5*25)+'ms');
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    sound(523.25,.17,.055,'sine',0);
    sound(659.25,.17,.05,'sine',.10);
    sound(783.99,.23,.055,'sine',.20);
    window.setTimeout(() => layer.remove(), 1600);
  }

  function findSuccess() {
    const targets = app.querySelectorAll(
      '.presc-feedback.success, .c93-result:not(.bad), .c93-finish, '+
      '.presc-finish, .game-win, .complete-card, .feedback.success, '+
      '.c93-memory-card.matched'
    );
    for (const target of targets) {
      if (rewardedElements.has(target)) continue;
      rewardedElements.add(target);
      if (target.matches('.c93-memory-card.matched')) {
        const board = target.closest('.c93-memory-grid');
        if (board && board.querySelectorAll('.c93-memory-card.matched').length % 2 !== 0) continue;
      }
      celebrate(target);
      break;
    }
  }

  function enhance() {
    scheduled = false;
    enhanceSchool();
    enhancePreschool();
    enhanceAccess();
    syncMotion();
    findSuccess();
  }
  function scheduleEnhance() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(enhance);
  }

  app.addEventListener('pointerdown', event => {
    const el = event.target.closest('button');
    if (!el || el.disabled || el.classList.contains('magic-motion-switch')) return;
    const qualifies = el.matches(
      '.r92-subject-card,.presc-adventure-tile,.c93-tile,.presc-option,'+
      '.c93-answer,.c93-memory-card,.memory-card,.choice,'+
      '.r92-nav-link,.presc-bottom-nav button,.r92-print-banner'
    );
    if (!qualifies) return;
    unlockAudio();
    const now = Date.now();
    if (now - lastTapAt > 75) {
      lastTapAt = now;
      tapParticles(event.clientX,event.clientY);
      sound(440,.065,.018,'sine');
    }
  }, {passive:true});

  app.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') &&
        event.target.closest('button') && !event.repeat) unlockAudio();
  });

  const observer = new MutationObserver(scheduleEnhance);
  observer.observe(app,{subtree:true,childList:true});
  if (reducedQuery.addEventListener) reducedQuery.addEventListener('change',syncMotion);
  else if (reducedQuery.addListener) reducedQuery.addListener(syncMotion);
  scheduleEnhance();
})();