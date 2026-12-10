/* Magiczna Kraina Nauki 11 — Wonder World interactive layer.
   Keeps all existing educational routes, local data and worksheets intact.
   No third-party libraries, tracking, autoplay or network dependencies. */
(() => {
  'use strict';
  const app = document.getElementById('app');
  if (!app || window.__wonderWorld11) return;
  window.__wonderWorld11 = true;

  const read = (key, fallback = '') => { try { return localStorage.getItem(key) ?? fallback; } catch (_) { return fallback; } };
  const write = (key, val) => { try { localStorage.setItem(key, val); } catch (_) {} };
  const osMotion = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
  const canHover = window.matchMedia ? matchMedia('(hover:hover) and (pointer:fine)').matches : false;
  const state = {
    motion: read('ww11-motion','on') !== 'off',
    audio: read('ww11-audio','off') === 'on',
    root:null, mode:'access', audioCtx:null, lastFX:0, lastWin:0, lastRootTime:0,
    raf:false, observer:null, intersection:null, previousFocus:null, game:null,
    timers:[], bubbleTimer:null, score:0, starGoal:12, round:0, inputIndex:0, sequence:[], showing:false
  };
  const allowed = () => state.motion && !osMotion.matches && !document.body.classList.contains('reduce-motion');
  const icons = {
    star:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 41 23 62 26 47 41 50 62 32 52 14 62 17 41 2 26 23 23Z" fill="#ffdb72" stroke="#fff4b1" stroke-width="2"/></svg>',
    fox:'<svg class="ww-fox-art" viewBox="0 0 240 230" aria-hidden="true"><defs><linearGradient id="ww-fox-fur" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ffbc5f"/><stop offset="1" stop-color="#ff6d49"/></linearGradient></defs><path d="M65 80 38 8 104 48M175 80 204 8 136 48" fill="#f57b4a" stroke="#ad4f42" stroke-width="5" stroke-linejoin="round"/><path d="M67 68 55 27 94 58M173 68 185 27 146 58" fill="#ffb5a9"/><path d="M55 170C23 126 36 70 88 47c21-10 43-10 64 0 52 23 65 79 33 123-27 40-103 40-130 0Z" fill="url(#ww-fox-fur)" stroke="#ca664c" stroke-width="4"/><path d="M53 128c19-20 37-6 67 15 30-21 48-35 67-15-9 49-36 73-67 73s-58-24-67-73Z" fill="#fff9ef"/><ellipse cx="92" cy="111" rx="8" ry="12" fill="#332b57"/><ellipse cx="148" cy="111" rx="8" ry="12" fill="#332b57"/><circle cx="89" cy="106" r="3" fill="white"/><circle cx="145" cy="106" r="3" fill="white"/><path d="M111 145q9-8 18 0l-9 9Z" fill="#41314f"/><path d="M119 153q-11 13-21 0M121 153q11 13 21 0" fill="none" stroke="#51415b" stroke-width="3" stroke-linecap="round"/><circle cx="74" cy="141" r="11" fill="#ff9e95" opacity=".8"/><circle cx="166" cy="141" r="11" fill="#ff9e95" opacity=".8"/><path d="M161 177q46 6 55 43-29 1-47-21" fill="url(#ww-fox-fur)" stroke="#ca664c" stroke-width="5"/><path d="M202 202q8 11 14 18l-22-2" fill="#fff9ef"/><path d="M86 200 80 221M154 200l6 21" stroke="#e78352" stroke-width="17" stroke-linecap="round"/></svg>',
    rocket:'<svg viewBox="0 0 116 156" aria-hidden="true"><path d="M57 9C31 33 23 83 30 116l55 0C92 83 83 33 57 9Z" fill="#fff" stroke="#5279b1" stroke-width="4"/><path d="M57 9C47 19 39 34 35 45h44C75 34 67 19 57 9Z" fill="#ff7caa"/><circle cx="57" cy="70" r="17" fill="#93defe" stroke="#5279b1" stroke-width="5"/><path d="M30 90 8 121l28-6M84 90l23 31-29-6" fill="#fd9c75" stroke="#5279b1" stroke-width="4"/><path d="m43 119 14 31 16-31" fill="#ffdf68"/><path d="m48 118 9 23 10-23" fill="#ff9f56"/></svg>'
  };
  const modeFor = root => root?.classList.contains('presc-shell') ? 'preschool'
    : root?.classList.contains('r92-shell') ? 'school'
    : root?.classList.contains('nova-access') ? 'access' : 'other';
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function sound(freq=523, length=.12, shape='sine', volume=.048) {
    if (!state.audio) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      const ctx = state.audioCtx ||= new Context();
      if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
      const osc=ctx.createOscillator(), gain=ctx.createGain(), now=ctx.currentTime;
      osc.type=shape; osc.frequency.setValueAtTime(freq,now);
      gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(volume,now+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,now+length);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now+length+.02);
    } catch (_) {}
  }
  function tune(notes) { notes.forEach(([f,d],i)=>{ const t=setTimeout(()=>sound(f,d),i*110); state.timers.push(t); }); }
  function syncOptions() {
    document.body.classList.toggle('ww-motion-off', !allowed());
    document.body.classList.toggle('ww-audio-off', !state.audio);
    document.querySelectorAll('[data-ww="motion"]').forEach(b=>{
      b.textContent = allowed() ? '✨ Animacje' : '🌙 Bez ruchu';
      b.setAttribute('aria-pressed',String(allowed()));
      b.title='Włącz lub wyłącz dodatkowe animacje';
      b.disabled=!!osMotion.matches || document.body.classList.contains('reduce-motion');
    });
    document.querySelectorAll('[data-ww="sound"]').forEach(b=>{
      b.textContent=state.audio ? '🔊 Dźwięk' : '🔇 Dźwięk';
      b.setAttribute('aria-pressed', String(state.audio));
      b.title='Efekty dźwiękowe są opcjonalne i domyślnie wyłączone';
    });
  }
  const controls = '<div class="ww-controls" aria-label="Ustawienia efektów"><button type="button" class="ww-control" data-ww="motion" aria-pressed="true">✨ Animacje</button><button type="button" class="ww-control" data-ww="sound" aria-pressed="false">🔇 Dźwięk</button></div>';
  function stage(kind) {
    return '<div class="ww-stage ww-stage--'+kind+'" aria-hidden="true">'+
      '<span class="ww-aura"></span><span class="ww-moon"></span><span class="ww-cloud ww-cloud--a"></span><span class="ww-cloud ww-cloud--b"></span>'+
      '<span class="ww-star ww-star--a">✦</span><span class="ww-star ww-star--b">✧</span><span class="ww-star ww-star--c">✦</span>'+
      '<span class="ww-planet ww-planet--a"></span><span class="ww-planet ww-planet--b"></span>'+
      '<span class="ww-airship">'+icons.rocket+'</span>'+
      '<span class="ww-island"><i class="ww-island-grass"></i><i class="ww-tree ww-tree--a"></i><i class="ww-tree ww-tree--b"></i><i class="ww-tower"><b></b></i></span>'+
      '<span class="ww-fox">'+icons.fox+'</span><span class="ww-sparkle ww-sparkle--a">✦</span><span class="ww-sparkle ww-sparkle--b">✦</span>'+
      '</div>';
  }
  function missionButtons(showLearn) {
    return '<div class="ww-hero-actions"><button class="ww-action ww-action-main" type="button" data-ww="games">🎮 Magiczna misja <span>▶</span></button>'+
      (showLearn?'<button class="ww-action ww-action-sub" type="button" data-act="route" data-route="library">📚 Odkrywaj</button>':'')+
      '</div>';
  }
  function insertBanner() {
    const banner=state.root.querySelector('.r92-banner');
    if (!banner) return;
    banner.classList.add('ww-banner');
    const nav=state.root.querySelector('.r92-nav');
    if(nav)nav.insertAdjacentHTML('afterbegin','<div class="ww-nav-label">MAPA PRZYGÓD <span>✦</span></div>');
    if(!state.root.querySelector('.r92-welcome')){
      banner.classList.add('ww-banner--compact');
      banner.insertAdjacentHTML('afterbegin',stage('space')+
        '<div class="ww-compact-header">✦ <strong>Akademia odkrywców</strong><small>Ucz się w swoim tempie</small></div>'+controls);
      return;
    }
    banner.insertAdjacentHTML('afterbegin',stage('space')+
      '<div class="ww-hero-copy"><span class="ww-eyebrow">🚀 BAZA MŁODYCH ODKRYWCÓW</span>'+
      '<h2>Twoja przygoda<br><em>zaczyna się tutaj!</em></h2>'+
      '<p>Wybierz misję. Odkrywaj, eksperymentuj i zdobywaj nowe umiejętności.</p>'+missionButtons(true)+'</div>'+controls);
    const welcome=state.root.querySelector('.r92-welcome');
    if (welcome) {
      const strip=document.createElement('div'); strip.className='ww-quest-strip';
      strip.innerHTML='<span class="ww-quest-pulse">✦</span><span><b>Nowe przygody każdego dnia</b><small>Wybierz przedmiot albo rozgrzej pamięć w magicznej misji.</small></span><button type="button" data-ww="games">Otwórz misję <span>→</span></button>';
      welcome.after(strip);
    }
    const cards=state.root.querySelectorAll('.r92-subject-card');
    cards.forEach((card,i)=>{ card.style.setProperty('--ww-i',i); card.classList.add('ww-adventure-card'); });
  }
  function insertPreschool() {
    const hero=state.root.querySelector('.presc-adventure-hero');
    if(hero){
      hero.classList.add('ww-preschool-hero');
      hero.insertAdjacentHTML('afterbegin',stage('garden'));
      const copy=hero.querySelector('.presc-adventure-copy');
      if(copy)copy.insertAdjacentHTML('beforeend',missionButtons(false));
    }
    const header=state.root.querySelector('.presc-header-actions');
    if(header)header.insertAdjacentHTML('beforeend',controls);
    const grid=state.root.querySelector('.presc-adventure-grid');
    if(grid)grid.querySelectorAll('.presc-adventure-tile').forEach((el,i)=>{el.style.setProperty('--ww-i',i);el.classList.add('ww-adventure-card');});
  }
  function insertAccess() {
    const hero=state.root.querySelector('.nova-access-showcase');
    if(hero){
      hero.classList.add('ww-access-hero');
      hero.insertAdjacentHTML('afterbegin',stage('welcome'));
      const title=hero.querySelector('h1');
      if(title){title.textContent='Wskocz do świata niesamowitych odkryć!';}
    }
    const profiles=state.root.querySelector('.nova-access-profiles');
    if(profiles)profiles.insertAdjacentHTML('afterbegin','<div class="ww-access-label"><span>✨</span> NOWA GENERACJA NAUKI PRZEZ ZABAWĘ <b>11.0</b></div>');
  }
  function insertCompanion() {
    if(state.mode==='other')return;
    if(!state.root.querySelector('.r92-welcome, .presc-adventure-hero, .nova-access-showcase'))return;
    if(state.root.querySelector('.ww-companion'))return;
    const widget=document.createElement('div');
    widget.className='ww-companion';
    widget.innerHTML='<div class="ww-companion-bubble" id="ww-fox-bubble" role="status" aria-live="polite" hidden></div>'+
      '<button class="ww-companion-button" data-ww="fox" type="button" aria-label="Porozmawiaj z Fikusiem" aria-describedby="ww-fox-label">'+
      '<span class="ww-companion-face">'+icons.fox+'</span><span class="ww-companion-glow">✦</span></button>'+
      '<span class="ww-companion-caption" id="ww-fox-label">Fikuś podpowie!</span>';
    state.root.appendChild(widget);
  }
  function showBubble(text) {
    const bubble=state.root?.querySelector('#ww-fox-bubble');
    if(!bubble)return;
    bubble.textContent=text; bubble.hidden=false;
    bubble.classList.remove('ww-bubble-in');void bubble.offsetWidth;bubble.classList.add('ww-bubble-in');
    clearTimeout(state.bubbleTimer);
    state.bubbleTimer=setTimeout(()=>{if(bubble.isConnected)bubble.hidden=true;},6000);
  }
  function foxTip() {
    const tips={
      school:['Nie musisz wiedzieć wszystkiego od razu. Każda próba to odkrycie!','Kliknij przedmiot, który dziś najbardziej Cię ciekawi.','Świetnie, że tu jesteś! Chcesz zagrać w gwiezdną misję?'],
      preschool:['Hej, odkrywco! Pokażesz mi, jak ćwiczysz pamięć?','Pomyłki to część zabawy. Próbujemy dalej!','Potrafisz złapać wszystkie magiczne gwiazdki?'],
      access:['Cześć! Wybierz profil, a otworzymy Twoją krainę.','Każdy odkrywca zaczyna od pierwszego małego kroku.']
    };
    const pool=tips[state.mode]||tips.access;return pool[Math.floor(Math.random()*pool.length)];
  }
  function reflectSuccess() {
    const success=state.root?.querySelector('.presc-feedback.success, .c93-finish, .presc-finish, .game-win, .complete-card, .feedback.success, .c93-memory-card.matched, .c93-result:not(.bad)');
    if(!success)return;
    if(Date.now()-state.lastWin<2000)return;
    state.lastWin=Date.now();
    celebrate(30);
    showBubble('Brawo! ✨ Widzisz, ile już potrafisz!');
    tune([[523,.12],[659,.12],[784,.24]]);
  }
  function enhance() {
    const root=app.firstElementChild;
    if(!root || root===state.root)return;
    state.root=root;state.mode=modeFor(root);state.lastRootTime=Date.now();
    document.body.dataset.wwWorld=state.mode;
    if(state.intersection){state.intersection.disconnect();state.intersection=null;}
    if(state.mode==='school')insertBanner();
    if(state.mode==='preschool')insertPreschool();
    if(state.mode==='access')insertAccess();
    insertCompanion();
    syncOptions();
    if(allowed() && root.animate){
      root.animate([{opacity:.55,transform:'translateY(14px) scale(.993)'},{opacity:1,transform:'translateY(0) scale(1)'}],
        {duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
    }
    if(allowed() && 'IntersectionObserver' in window){
      state.intersection=new IntersectionObserver((entries,observer)=>{
        entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ww-visible');observer.unobserve(e.target);}});
      },{rootMargin:'0px 0px 40px 0px',threshold:.04});
      root.querySelectorAll('.ww-adventure-card, .r92-rail-card, .presc-question-card, .c93-tile, .studio-theme-card').forEach((el,i)=>{
        if(i>36)return;
        el.classList.add('ww-reveal');
        state.intersection.observe(el);
      });
    }
    reflectSuccess();
  }
  let pending=false;
  const observe=()=>{
    if(pending)return; pending=true;
    requestAnimationFrame(()=>{pending=false;enhance();});
  };
  const observer=new MutationObserver(observe);
  observer.observe(app,{childList:true});
  if(osMotion.addEventListener)osMotion.addEventListener('change',syncOptions);
  else if(osMotion.addListener)osMotion.addListener(syncOptions);
  observe();

  function burst(x,y,n=6) {
    if(!allowed())return;
    const layer=document.createElement('div');layer.className='ww-particle-layer';layer.setAttribute('aria-hidden','true');
    const colors=['#fff5b0','#ff93c4','#a5ffff','#c8aeff','#80efca'];
    for(let i=0;i<n;i++){
      const piece=document.createElement('span');
      const angle=Math.PI*2*i/n, d=32+(i%4)*19;
      piece.textContent=i%3?'✦':'✧';piece.style.cssText='left:'+x+'px;top:'+y+'px;--dx:'+(Math.cos(angle)*d).toFixed(0)+'px;--dy:'+(Math.sin(angle)*d).toFixed(0)+'px;color:'+colors[i%colors.length]+';animation-delay:'+(i%4*30)+'ms;';
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);setTimeout(()=>layer.remove(),950);
  }
  function celebrate(n=35) {
    if(!allowed())return;
    const layer=document.createElement('div');layer.className='ww-celebration';layer.setAttribute('aria-hidden','true');
    for(let i=0;i<n;i++){
      const p=document.createElement('i');p.style.cssText='--x:'+(Math.random()*100).toFixed(1)+'%;--d:'+(Math.random()*1.7).toFixed(2)+'s;--r:'+(Math.random()*720|0)+'deg;--h:'+(['#ffd66c','#ff8ebc','#5ddbcf','#8ca7ff','#b78afd'][i%5])+';';
      layer.appendChild(p);
    }
    document.body.appendChild(layer);setTimeout(()=>layer.remove(),3000);
  }
  function portal(x,y) {
    if(!allowed())return;
    const p=document.createElement('div');p.className='ww-portal';
    p.style.setProperty('--ox',x+'px');p.style.setProperty('--oy',y+'px');
    document.body.appendChild(p);setTimeout(()=>p.remove(),740);
  }
  function isNav(btn) {
    const act=btn?.getAttribute('data-act');
    return !!act && /^(route|preschool-home|c93-games|c93-start|studio-puzzles|studio-coloring|start-lesson|r92-subject|subject|launch-game|preschool-start|start-math|preschool-demo|demo|choose-child)$/.test(act);
  }
  app.addEventListener('pointerdown', e=>{
    const button=e.target.closest('button');if(!button || button.disabled)return;
    if(allowed() && Date.now()-state.lastFX>120) {
      state.lastFX=Date.now();
      if(button.closest('.ww-companion, .ww-hero-actions, .r92-subjects-grid, .presc-adventure-grid, .c93-memory-grid, .c93-answers, .presc-options, .r92-nav, .presc-bottom-nav')){
        burst(e.clientX,e.clientY,5);
      }
    }
  },{passive:true});
  // Capture navigation before the core app replaces its root synchronously.
  app.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(button && !button.disabled && isNav(button)){
      if(allowed())portal(e.clientX||window.innerWidth/2,e.clientY||window.innerHeight/2);
      sound(550,.065);
    }
  },true);
  app.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button || !app.contains(button) || button.disabled)return;
    const command=button.dataset.ww;
    if(!command)return;
    e.preventDefault();e.stopPropagation();
    if(command==='sound'){
      state.audio=!state.audio;write('ww11-audio',state.audio?'on':'off');
      if(!state.audio)window.speechSynthesis?.cancel();
      syncOptions();if(state.audio)tune([[440,.1],[660,.1]]);
    }
    if(command==='motion'){state.motion=!state.motion;write('ww11-motion',state.motion?'on':'off');syncOptions();}
    if(command==='fox'){
      const msg=foxTip();showBubble(msg);sound(740,.09);
      if(state.audio && window.speechSynthesis && window.SpeechSynthesisUtterance){
        try {
          speechSynthesis.cancel();
          const utterance=new SpeechSynthesisUtterance(msg);
          utterance.lang='pl-PL';utterance.rate=.95;utterance.pitch=1.14;
          speechSynthesis.speak(utterance);
        } catch (_) {}
      }
    }
    if(command==='games'){openArcade();}
  });

  // Independent, optional two-game arcade. It never writes child progress or changes lesson data.
  function clearGameTimers(){state.timers.forEach(clearTimeout);state.timers=[];}
  function gameHTML() {
    return '<div class="ww-arcade-backdrop" id="ww-arcade" role="dialog" aria-modal="true" aria-labelledby="ww-arcade-title">'+
      '<div class="ww-arcade" tabindex="-1"><button class="ww-arcade-close" data-arcade="close" type="button" aria-label="Zamknij gry">✕</button>'+
      '<div class="ww-arcade-head"><span class="ww-arcade-logo">✦</span><div><span class="ww-eyebrow">MAGICZNY PARK ROZRYWKI</span><h2 id="ww-arcade-title">Misje Fikusia</h2><p>Krótka zabawa, dużo odkryć. Bez ocen i bez pośpiechu.</p></div></div>'+
      '<div class="ww-arcade-games"><button type="button" data-arcade="stars" class="ww-game-choice"><span>🌟</span><b>Gwiezdny łowca</b><small>Złap 12 gwiazdek, trenując spostrzegawczość.</small><em>GRAJ →</em></button>'+
      '<button type="button" data-arcade="echo" class="ww-game-choice"><span>🎶</span><b>Muzyczne echo</b><small>Zapamiętaj kolorowy rytm i odtwórz go.</small><em>GRAJ →</em></button></div>'+
      '<div class="ww-arcade-board" id="ww-arcade-board" aria-live="polite"></div>'+
      '<p class="ww-arcade-note">Gra działa również bez dźwięku. Postępy w lekcjach pozostają bez zmian.</p></div></div>';
  }
  function openArcade() {
    if(document.getElementById('ww-arcade'))return;
    state.previousFocus=document.activeElement;state.game=null;clearGameTimers();
    document.body.insertAdjacentHTML('beforeend',gameHTML());
    document.body.classList.add('ww-arcade-open');
    document.querySelector('#ww-arcade .ww-arcade-close')?.focus();
    sound(700,.1);
  }
  function closeArcade() {
    clearGameTimers();state.game=null;state.showing=false;document.getElementById('ww-arcade')?.remove();
    document.body.classList.remove('ww-arcade-open');
    if(state.previousFocus?.isConnected)state.previousFocus.focus();
  }
  function board(){return document.getElementById('ww-arcade-board');}
  function setBoard(html){const b=board();if(b)b.innerHTML=html;}
  function chooseGame(name) {
    clearGameTimers();state.game=name;state.score=0;state.round=0;state.inputIndex=0;
    document.querySelectorAll('.ww-game-choice').forEach(el=>el.classList.toggle('ww-choice-selected',el.dataset.arcade===name));
    if(name==='stars')startStars();else startEcho();
  }
  function startStars() {
    state.starGoal=12;
    setBoard('<div class="ww-game-status"><strong>🌟 Złap gwiazdki!</strong><span>Zdobyte: <b id="ww-score">0</b> / 12</span></div>'+
      '<div class="ww-starfield" id="ww-starfield" aria-label="Pole gwiazdek"><div class="ww-starfield-tip">Klikaj lub dotykaj świecących gwiazdek!</div></div>'+
      '<div class="ww-game-footer"><span>Nie ma limitu czasu — baw się we własnym tempie.</span><button class="ww-small-btn" data-arcade="restart" type="button">↻ Od nowa</button></div>');
    for(let i=0;i<5;i++)spawnStar();
  }
  function spawnStar() {
    const field=document.getElementById('ww-starfield');if(!field || state.game!=='stars' || state.score>=state.starGoal)return;
    const b=document.createElement('button');b.type='button';b.dataset.arcade='catch';b.className='ww-catch-star';
    b.setAttribute('aria-label','Złap magiczną gwiazdkę');
    b.style.left=(7+Math.random()*82).toFixed(1)+'%';
    b.style.top=(18+Math.random()*64).toFixed(1)+'%';
    b.style.setProperty('--delay',(Math.random()*2).toFixed(2)+'s');
    b.innerHTML=['⭐','🌟','✨'][Math.random()*3|0];field.appendChild(b);
  }
  function catchStar(button) {
    if(state.game!=='stars' || state.score>=state.starGoal)return;
    state.score++;
    const score=document.getElementById('ww-score');if(score)score.textContent=state.score;
    const rect=button.getBoundingClientRect();
    burst(rect.left+rect.width/2,rect.top+rect.height/2,9);
    sound(440+(state.score%6)*68,.11,'sine',.075);
    button.remove();
    if(state.score>=state.starGoal){
      celebrate(55);tune([[523,.1],[659,.1],[784,.15],[1046,.3]]);
      setBoard('<div class="ww-victory"><span>🏆🦊✨</span><h3>Gwiezdna misja wykonana!</h3><p>Zebrałeś 12 magicznych gwiazdek. Uważne oczy i szybkie palce!</p>'+
        '<div class="ww-victory-actions"><button class="ww-action ww-action-main" data-arcade="stars">🌟 Zagraj ponownie</button><button class="ww-action ww-action-sub" data-arcade="echo">🎶 Muzyczne echo</button></div></div>');
      return;
    }
    spawnStar();
  }
  const pads=[{name:'Różowy',frequency:392,icon:'🌸'},{name:'Niebieski',frequency:523,icon:'💧'},{name:'Żółty',frequency:659,icon:'☀️'},{name:'Zielony',frequency:784,icon:'🍃'}];
  function startEcho() {
    state.sequence=[];state.round=0;state.showing=false;
    setBoard('<div class="ww-game-status"><strong>🎶 Muzyczne echo</strong><span>Runda <b id="ww-round">1</b> / 5</span></div>'+
      '<div class="ww-echo-prompt" id="ww-echo-prompt" role="status">Popatrz i zapamiętaj kolejność kolorów.</div>'+
      '<div class="ww-echo-pads">'+pads.map((p,i)=>'<button type="button" class="ww-echo-pad ww-echo-'+i+'" data-arcade="pad" data-pad="'+i+'" aria-label="'+p.name+'" disabled><span>'+p.icon+'</span><small>'+p.name+'</small></button>').join('')+'</div>'+
      '<div class="ww-game-footer"><span>Możesz też naciskać klawisze 1–4.</span><button class="ww-small-btn" data-arcade="repeat" type="button">↻ Powtórz wzór</button></div>');
    nextEcho();
  }
  function flashPad(i) {
    const pad=document.querySelector('.ww-echo-pad[data-pad="'+i+'"]');if(!pad)return;
    pad.classList.add('ww-pad-lit');sound(pads[i].frequency,.23,'sine',.065);
    const timer=setTimeout(()=>pad.classList.remove('ww-pad-lit'),370);state.timers.push(timer);
  }
  function echoPrompt(message) {const p=document.getElementById('ww-echo-prompt');if(p)p.textContent=message;}
  function activatePads(on) {document.querySelectorAll('.ww-echo-pad').forEach(p=>{p.disabled=!on;});}
  function playback() {
    if(state.game!=='echo')return;
    clearGameTimers();state.showing=true;state.inputIndex=0;activatePads(false);
    echoPrompt('👀 Patrz uważnie! Za chwilę Twoja kolej.');
    state.sequence.forEach((index,i)=>{
      const t=setTimeout(()=>{if(state.game==='echo')flashPad(index);},650+i*750);state.timers.push(t);
    });
    const final=setTimeout(()=>{if(state.game!=='echo')return;state.showing=false;activatePads(true);echoPrompt('👉 Teraz Twoja kolej! Powtórz kolorowy rytm.');},750+state.sequence.length*750);
    state.timers.push(final);
  }
  function nextEcho() {
    if(state.game!=='echo')return;
    state.round++;state.sequence.push(Math.random()*pads.length|0);
    const round=document.getElementById('ww-round');if(round)round.textContent=state.round;
    playback();
  }
  function echoTap(i) {
    if(state.game!=='echo'||state.showing)return;
    flashPad(i);
    const good=state.sequence[state.inputIndex]===i;
    if(!good) {
      activatePads(false);state.showing=true;
      echoPrompt('💛 Jeszcze jedna próba! Popatrz na wzór ponownie.');
      sound(260,.16,'triangle',.04);
      const t=setTimeout(playback,900);state.timers.push(t);
      return;
    }
    state.inputIndex++;
    if(state.inputIndex>=state.sequence.length){
      activatePads(false);state.showing=true;
      if(state.round>=5){
        celebrate(55);tune([[523,.1],[659,.12],[784,.12],[1046,.24]]);
        setBoard('<div class="ww-victory"><span>🦊🎵🏆</span><h3>Mistrz kolorowej melodii!</h3><p>Udało Ci się zapamiętać wszystkie pięć sekwencji. Wspaniała pamięć!</p>'+
          '<div class="ww-victory-actions"><button class="ww-action ww-action-main" data-arcade="echo">🎶 Jeszcze raz</button><button class="ww-action ww-action-sub" data-arcade="stars">🌟 Gwiezdny łowca</button></div></div>');
      }else {
        echoPrompt('✨ Brawo! Następna runda będzie troszkę dłuższa.');
        const t=setTimeout(nextEcho,900);state.timers.push(t);
      }
    }
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-arcade]');
    if(!el || !document.getElementById('ww-arcade'))return;
    e.preventDefault();
    const action=el.dataset.arcade;
    if(action==='close'){closeArcade();return;}
    if(action==='stars'||action==='echo'){chooseGame(action);return;}
    if(action==='restart'){chooseGame(state.game);return;}
    if(action==='catch'){catchStar(el);return;}
    if(action==='pad'){echoTap(Number(el.dataset.pad));return;}
    if(action==='repeat' && state.game==='echo'){playback();}
  });
  document.addEventListener('pointerdown',e=>{
    if(e.target.id==='ww-arcade')closeArcade();
  });
  document.addEventListener('keydown',e=>{
    const modal=document.getElementById('ww-arcade');if(!modal)return;
    if(e.key==='Escape'){e.preventDefault();closeArcade();return;}
    if(state.game==='echo'&&!state.showing&&/^[1-4]$/.test(e.key)&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){e.preventDefault();echoTap(Number(e.key)-1);}
    if(e.key==='Tab') {
      const focusables=Array.from(modal.querySelectorAll('button:not(:disabled)'));
      if(!focusables.length)return;
      if(e.shiftKey && document.activeElement===focusables[0]){e.preventDefault();focusables[focusables.length-1].focus();}
      else if(!e.shiftKey && document.activeElement===focusables[focusables.length-1]){e.preventDefault();focusables[0].focus();}
    }
  });

  if(canHover){
    let frame=0,coords=null;
    document.addEventListener('pointermove',e=>{
      if(!allowed()||state.mode==='other'||!state.root)return;
      const rect=state.root.querySelector('.ww-stage')?.getBoundingClientRect();if(!rect)return;
      if(e.clientY<rect.top-50||e.clientY>rect.bottom+50)return;
      coords={x:(e.clientX-rect.left)/rect.width-.5,y:(e.clientY-rect.top)/rect.height-.5};
      if(frame)return;frame=requestAnimationFrame(()=>{
        frame=0;const stageEl=state.root?.querySelector('.ww-stage');
        if(stageEl&&coords){stageEl.style.setProperty('--px',(coords.x*14).toFixed(1)+'px');stageEl.style.setProperty('--py',(coords.y*9).toFixed(1)+'px');}
      });
    },{passive:true});
  }
  window.addEventListener('pagehide',()=>{clearGameTimers();state.audioCtx?.close().catch(()=>{});});
})();