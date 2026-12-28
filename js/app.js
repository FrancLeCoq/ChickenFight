(() => {
  'use strict';

  const tg = window.Telegram?.WebApp;
  const WALLET_PAGE = 'https://franclecoq.github.io/Wallet/connect-wallet.html';
  const BACKEND = 'https://mubqtnqulpyehkgubhnh.supabase.co/functions/v1';
  const STORAGE = {
    lang: 'flc_lang', holder: 'flc_holder', balance: 'flc_balance', reason: 'flc_reason',
    walletLinked: 'flc_walletLinked', profile: 'flc_fight_profile_v1', sound: 'flc_fight_sound'
  };
  const { F, LADDER, EVOS, COMBOS, portrait, evoFor } = window.CFFighters;

  const I18N = {
    fr: {
      tagline: 'Dix rivaux. Une couronne. Un seul coq.',
      profile: 'MON COQ', profileSub: 'Évolutions, trophées et statistiques',
      level: 'NIVEAU', wins: 'VICTOIRES', losses: 'DÉFAITES', feathers: 'PLUMES', beaten: 'RIVAUX VAINCUS',
      achievements: 'TROPHÉES', howToPlay: 'COMMENT JOUER ?', evolutions: 'MÉTAMORPHOSES',
      walletConnected: '✅ Connecté', walletNoFranc: '⚠️ Connecté — aucun $FRANC', walletNotConnected: 'Non connecté',
      status: '<b>1er rival</b> et <b>La Street</b> : gratuits pour tous<br><b>Holders $FRANC</b> : toute l’échelle, les métamorphoses + 4 vies dans La Street',
      victory: 'VICTOIRE !', menu: 'MENU', share: 'PARTAGER', newAchievement: 'Nouveau trophée',
      holderOnlyTitle: 'RÉSERVÉ AUX HOLDERS', holderOnlyText: 'Le Coq Noir est ouvert à tous. La suite de l’échelle est réservée aux détenteurs de <b>$FRANC</b>.<br>Connecte ton wallet pour la débloquer.',
      connectWallet: '👛 CONNECTER LE WALLET', close: 'FERMER',
      shareWin: '🐓 Je viens de gagner un combat dans ChickenFight ! Qui ose me défier ? 🔥',
      titles: ['Coq débutant','Combattant du poulailler','Coq aguerri','Champion de la basse-cour','Coq légendaire'],
      rules: [
        ['🕹️','Se déplacer','◀ ▶ pour avancer ou reculer, ▲ pour sauter, ▼ pour s’accroupir. Reculer = se mettre en garde.'],
        ['🔥','Enchaîner','Trois touches à la suite, sans se presser : trois fois BEC, trois fois AILE ou trois fois PATTE, et ça part. Tout est dans le carnet de coups 📖.'],
        ['👊','Coup double','Deux touches ensemble, pour un tiers de jauge : BEC + AILE ou BEC + PATTE.'],
        ['🥊','Bec','Rapide et sûr. ▲ + bec : uppercut. De loin, ▶ + bec : charge.'],
        ['🪽','Aile','Le coup le plus fort, mais plus lent. ▲ + aile : saut périlleux. ▼ + aile : projectile de ta forme actuelle.'],
        ['🦵','Patte','Touche plus loin. ▼ + patte : pirouette qui fait tomber. En l’air : coup plongeant.'],
        ['🥚','Coup fatal','Quand la jauge est pleine, le bouton ŒUF clignote. Dans La Street, il utilise l’arme ramassée (appui long pour les pouvoirs).'],
        ['👑','Évoluer','Ton coq se métamorphose en battant les niveaux 4, 5, 7 et 8. Dans La Street, il prend toujours sa meilleure forme.']
      ]
    },
    en: {
      tagline: 'Ten rivals. One crown. One rooster.',
      profile: 'MY ROOSTER', profileSub: 'Evolutions, trophies and statistics',
      level: 'LEVEL', wins: 'WINS', losses: 'LOSSES', feathers: 'FEATHERS', beaten: 'RIVALS BEATEN',
      achievements: 'TROPHIES', howToPlay: 'HOW TO PLAY?', evolutions: 'EVOLUTIONS',
      walletConnected: '✅ Connected', walletNoFranc: '⚠️ Connected — no $FRANC', walletNotConnected: 'Not connected',
      status: '<b>1st rival</b> and <b>The Street</b>: free for everyone<br><b>$FRANC holders</b>: the whole ladder, evolutions + 4 lives in The Street',
      victory: 'VICTORY!', menu: 'MENU', share: 'SHARE', newAchievement: 'New trophy',
      holderOnlyTitle: 'HOLDERS ONLY', holderOnlyText: 'The Black Rooster is open to everyone. The rest of the ladder is reserved for <b>$FRANC</b> holders.<br>Connect your wallet to unlock it.',
      connectWallet: '👛 CONNECT WALLET', close: 'CLOSE',
      shareWin: '🐓 I just won a ChickenFight! Who dares challenge me? 🔥',
      titles: ['Beginner Rooster','Coop Fighter','Seasoned Rooster','Barnyard Champion','Legendary Rooster'],
      rules: [
        ['🕹️','Move','◀ ▶ to step forward or back, ▲ to jump, ▼ to crouch. Moving back = guarding.'],
        ['🔥','Combos','Three buttons in a row, no rush: three PECKS, three WINGS or three KICKS and off it goes. They are all in the move book 📖.'],
        ['👊','Double hit','Two buttons together, for a third of the meter: PECK + WING or PECK + KICK.'],
        ['🥊','Peck','Fast and safe. ▲ + peck: uppercut. From afar, ▶ + peck: charge.'],
        ['🪽','Wing','The strongest hit, but slower. ▲ + wing: somersault. ▼ + wing: projectile of your current form.'],
        ['🦵','Kick','Longer reach. ▼ + kick: spinning sweep that knocks down. In the air: dive kick.'],
        ['🥚','Finisher','When the meter is full the EGG button blinks. In The Street it fires the weapon you picked up (hold it for powers).'],
        ['👑','Evolve','Your rooster transforms when you beat levels 4, 5, 7 and 8. In The Street he always takes his best form.']
      ]
    }
  };

  const ACHIEVEMENTS = {
    firstWin: { icon:'🥚', fr:['Premier sang','Remporter un premier combat'], en:['First win','Win your first fight'] },
    streak3: { icon:'🔥', fr:['Coq en feu','Gagner 3 combats de suite'], en:['On fire','Win 3 fights in a row'] },
    perfect: { icon:'💎', fr:['Sans une plume froissée','Gagner avec tous ses PV'], en:['Flawless','Win at full health'] },
    tactician: { icon:'🎭', fr:['Dur à cuire','Gagner un combat en difficulté DUR'], en:['Tough bird','Win a fight on HARD difficulty'] },
    veteran: { icon:'🏅', fr:['Vétéran','Disputer 10 combats'], en:['Veteran','Play 10 fights'] },
    elephant: { icon:'🐘', fr:['Poids plume','Terrasser l’éléphant'], en:['Featherweight','Bring down the elephant'] },
    royal: { icon:'👑', fr:['Vive le Roi !','Détrôner le Coq Royal'], en:['Long live the King!','Dethrone the Royal Rooster'] },
    phenix: { icon:'🐦‍🔥', fr:['Renaissance','Réveiller le Phénix'], en:['Rebirth','Awaken the Phoenix'] },
    street25: { icon:'🌃', fr:['Terreur des rues','Éliminer 25 ennemis dans La Street'], en:['Street terror','Take down 25 enemies in The Street'] }
  };

  const defaultProfile = () => ({
    xp:0, level:1, wins:0, losses:0, draws:0, feathers:0, streak:0, bestStreak:0,
    ladder:0, evoMin:0, hard:{}, form:null, achievements:{}, fights:0
  });

  let lang = localStorage.getItem(STORAGE.lang) || 'fr';
  let isHolder = safeJson(localStorage.getItem(STORAGE.holder), false);
  let francBalance = Number(localStorage.getItem(STORAGE.balance) || 0);
  let unlockReason = localStorage.getItem(STORAGE.reason) || null;
  let walletLinked = safeJson(localStorage.getItem(STORAGE.walletLinked), false);
  let profile = Object.assign(defaultProfile(), safeJson(localStorage.getItem(STORAGE.profile), {}));
  profile.achievements = profile.achievements || {};
  profile.hard = profile.hard || {};
  // L'échelle est passée de sept à dix rivaux : on replace chacun à la bonne marche
  if(!profile.v){ const n = Math.min(7, profile.ladder || 0), s = n + (n > 6 ? Object.keys(profile.hard).length : 0); profile.evoMin = [2,4,7,14].filter(k => s >= k).length; profile.ladder = [0,1,2,4,5,7,9,10][n]; profile.v = 5; }
  let soundEnabled = safeJson(localStorage.getItem(STORAGE.sound), true);

  let currentScreen = 'menu', screenStack = [], toastTimer = null;

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const tr = key => I18N[lang][key] ?? key;
  const tl = window.CFText;                 // texte français → langue affichée (js/lang.js)
  const L = (fr, en) => lang === 'fr' ? fr : en;
  const colon = () => L('\u00a0:',':');
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const pick = a => a[Math.floor(Math.random()*a.length)];

  function safeJson(value, fallback){
    try { return value == null ? fallback : JSON.parse(value); } catch { return fallback; }
  }

  function saveProfile(){
    profile.level = levelFromXp(profile.xp);
    localStorage.setItem(STORAGE.profile, JSON.stringify(profile));
  }

  function levelFromXp(xp){ return Math.min(50, Math.floor(Math.sqrt(xp / 75)) + 1); }

  function xpFloor(level){ return 75 * Math.pow(level - 1, 2); }

  function xpCeil(level){ return 75 * Math.pow(level, 2); }

  function lockSvg(open){
    if(open){
      return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 9.6-2" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="4" y="10" width="14" height="10" rx="2.5" fill="#fff"/><circle cx="11" cy="14.5" r="1.6" fill="#15803d"/><rect x="10.2" y="14.5" width="1.6" height="3.2" rx=".8" fill="#15803d"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="10" rx="2.5" fill="#fff"/><circle cx="12" cy="14.5" r="1.6" fill="#b45309"/><rect x="11.2" y="14.5" width="1.6" height="3.2" rx=".8" fill="#b45309"/></svg>`;
  }

  function initTelegram(){
    if(!tg) return;
    try{
      tg.ready(); tg.expand();
      tg.setHeaderColor?.('#0d0520');
      tg.setBackgroundColor?.('#0d0520');
      tg.disableVerticalSwipes?.();
    }catch{}
  }

  async function detectHolder(){
    if(tg?.initData){
      try{
        const res = await fetch(`${BACKEND}/check-franc`, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({ initData:tg.initData })
        });
        if(!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json() || {};
        // Tolerant parsing: the backend contract may drift across Francis Le Coq
        // games, so accept the common key variants rather than silently failing.
        const balance = Number(data.balance ?? data.amount ?? data.franc ?? 0) || 0;
        const linked = data.walletLinked ?? data.linked ?? data.connected ?? !!(data.wallet || data.address);
        const hasFranc = data.hasFranc ?? data.hasToken ?? data.owned ?? balance > 0;
        const unlocked = data.unlocked ?? data.holder ?? data.isHolder ?? data.hasAccess;
        walletLinked = !!linked;
        isHolder = !!(unlocked ?? (linked && hasFranc));
        unlockReason = data.reason || (isHolder ? 'solana' : null);
        francBalance = isHolder ? balance : 0;
        localStorage.setItem(STORAGE.holder, JSON.stringify(isHolder));
        localStorage.setItem(STORAGE.balance, String(francBalance));
        localStorage.setItem(STORAGE.reason, unlockReason || '');
        localStorage.setItem(STORAGE.walletLinked, JSON.stringify(walletLinked));
      }catch(err){
        console.warn('Holder check unavailable, cached state kept.', err);
      }
    }
    renderAccessState();
  }

  function reloadCachedAccess(){
    isHolder = safeJson(localStorage.getItem(STORAGE.holder), isHolder);
    francBalance = Number(localStorage.getItem(STORAGE.balance) || francBalance || 0);
    unlockReason = localStorage.getItem(STORAGE.reason) || unlockReason;
    walletLinked = safeJson(localStorage.getItem(STORAGE.walletLinked), walletLinked);
  }

  function refreshAccess(){
    reloadCachedAccess();
    renderAccessState();
    if(tg?.initData) detectHolder();
  }

  function renderAccessState(){
    const walletBtn = $('#walletBtn');
    const walletSub = $('#walletSub');
    walletBtn.classList.remove('holder','linked-no-token');
    if(isHolder){
      walletBtn.classList.add('holder');
      const symbol = unlockReason === 'ton' ? '💎' : unlockReason === 'stars' ? '⭐' : '◎';
      const balance = francBalance ? Number(francBalance).toLocaleString() : '?';
      walletSub.textContent = unlockReason === 'stars' ? L('Débloqué avec ⭐','Unlocked via ⭐') : `${tr('walletConnected')} ${symbol} · ${balance} $FRANC`;
      $('#walletLock').innerHTML = lockSvg(true);
    }else if(walletLinked){
      walletBtn.classList.add('linked-no-token');
      walletSub.textContent = tr('walletNoFranc');
      $('#walletLock').innerHTML = lockSvg(false);
    }else{
      walletSub.textContent = tr('walletNotConnected');
      $('#walletLock').innerHTML = lockSvg(false);
    }
    const bar = $('#statusBar');
    bar.className = `status-bar ${isHolder ? 'franc' : 'no-franc'}`;
    bar.innerHTML = tr('status');
  }

  function applyLanguage(){
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if(typeof tr(key) === 'string') el.textContent = tr(key);
    });
    // Textes fixes de la page : le français d'origine est gardé dans data-l
    $$('[data-l]').forEach(el => { if(!el.dataset.l) el.dataset.l = el.innerHTML; el.innerHTML = tl(el.dataset.l); });
    renderStreetBest();
    $('#flagFr').classList.toggle('active',lang === 'fr');
    $('#flagEn').classList.toggle('active',lang === 'en');
    window.CFSound.set(soundEnabled); $('#soundBtn').textContent = soundEnabled ? '🔊' : '🔇';
    $$('.open-lock').forEach(el => el.innerHTML = lockSvg(true));
    renderAccessState();
    renderProfile(); if(currentScreen === 'select') openSelect(rtMode);
    updateScreenCaption();
  }

  function setLang(next){
    lang = next;
    localStorage.setItem(STORAGE.lang, lang);
    applyLanguage();
  }

  function screenTitle(name){ return { profile:tr('profile'), realtime:tl('COMBAT'), select:tl('SÉLECTION') }[name] || ''; }
  function updateScreenCaption(){ $('#screenCaption').textContent = screenTitle(currentScreen); }

  function showScreen(name, push=true){
    if(name === currentScreen) return;
    if(push) screenStack.push(currentScreen);
    $$('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
    currentScreen = name;
    // Seul le combat fige la page : en paysage, les menus doivent défiler.
    document.body.classList.toggle('fighting', name === 'realtime');
    $('#backBtn').classList.toggle('hidden', name === 'menu' || name === 'realtime');
    updateScreenCaption(); heroLoop();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function goBack(){ showScreen(screenStack.pop() || 'menu', false); }
  function goMenu(){ closeModal(); window.ChickenArena?.stop(); rtActive = false; screenStack = []; showScreen('menu', false); }
  function goWallet(){ window.location.href = WALLET_PAGE; }

  function showModal(html){
    $('#modalContent').innerHTML = html;
    $('#modalOverlay').classList.add('show'); $('#modalOverlay').setAttribute('aria-hidden','false');
  }
  function closeModal(){
    $('#modalOverlay').classList.remove('show'); $('#modalOverlay').setAttribute('aria-hidden','true');
    if(rtActive) window.ChickenArena.pause(false);
  }
  function showHolderModal(){
    showModal(`<div class="modal-ico">👑</div><h2>${tr('holderOnlyTitle')}</h2><p>${tr('holderOnlyText')}</p>
      <div class="modal-actions"><button class="modal-btn green" data-modal-action="wallet">${tr('connectWallet')}</button>
      <button class="modal-btn purple" data-modal-action="close">${tr('close')}</button></div>`);
  }
  const ACTIONS = {
    close: closeModal, wallet: goWallet, menu: goMenu, share: shareResult,
    retry(){ closeModal(); rtMode === 'street' ? startStreet() : startFight(); },
    next(){ closeModal(); rtOpponent = LADDER[LADDER.indexOf(rtOpponent)+1] || rtOpponent; startFight(); },
    select(){ closeModal(); screenStack = ['menu']; const m = rtMode; showScreen('select', false); openSelect(m); },
    forfeit: rtForfeit
  };

  // ── Évolution du coq ──────────────────────────────────────────
  /** Meilleure forme gagnée ; celles d'avant l'échelle à dix restent acquises. */
  const evoIndex = () => Math.max(evoFor(profile.ladder), profile.evoMin || 0);
  const currentForm = () => { const i = EVOS.findIndex(e => e.id === profile.form); return i >= 0 && i <= evoIndex() ? profile.form : EVOS[evoIndex()].id; };
  const EVO_REQ = EVOS.map(e => e.need ? [`Bats le niveau ${e.need}`,`Beat level ${e.need}`] : ['','']);

  function renderEvos(root){
    if(!root) return; const n = evoIndex(), form = currentForm();
    root.innerHTML = EVOS.map((e,i) => `<button class="evo ${i<=n?'':'locked'} ${e.id===form?'active':''}" type="button" data-evo="${i}">
      <canvas width="150" height="170"></canvas><b>${tl(F[e.id].title)}</b><small>${i<=n ? tl(e.perk) : L(...EVO_REQ[i])}</small></button>`).join('');
    $$('canvas',root).forEach((cv,i) => portrait(cv, EVOS[i].id, i<=n ? {} : { silhouette:'#150a2c' }));
    $$('[data-evo]',root).forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.evo; if(i > n){ toast(`🔒 ${L(...EVO_REQ[i])}`); return; }
      profile.form = EVOS[i].id; saveProfile(); window.CFSound.play('pick'); $$('.evo-strip').forEach(renderEvos);
    }));
  }

  /** Cinématique de métamorphose : l'ancienne forme éclate en lumière. */
  function evolve(from, to, then){
    const ov = $('#evoOverlay'), cv = $('#evoCanvas'), c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.width = innerWidth*dpr, H = cv.height = innerHeight*dpr, wide = W > H, base = Math.min(H*(wide ? .86 : .56)/620, W*(wide ? .5 : .92)/560), T = F[to], t0 = performance.now(); let done = false, raf = 0, boom = false;
    const mk = (id,o) => { const k = document.createElement('canvas'); k.width = 560; k.height = 620; portrait(k,id,o); return k; };
    const A = mk(from,{}), As = mk(from,{ silhouette:'#fff' }), Bs = mk(to,{ silhouette:'#fff' }), B = mk(to,{ mood:3 }), Bh = mk(to,{ mood:0 });
    $('#evoTitle').textContent = ''; $('#evoText').textContent = ''; $('#evoOk').classList.add('hidden');
    ov.classList.add('show'); ov.setAttribute('aria-hidden','false'); window.CFSound.play('evolve');
    const bits = Array.from({length:70}, () => ({ a:Math.random()*6.28, v:3+Math.random()*11, s:3+Math.random()*7, h:Math.random() }));
    const draw = now => {
      const t = (now-t0)/1000, cx = W*(wide ? .32 : .5), cy = H*(wide ? .52 : .42), rev = t > 2.6, k = rev ? 1 : Math.min(1, t/2.4);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const g = c.createRadialGradient(cx,cy,20,cx,cy,W*.75); g.addColorStop(0, rev ? T.col : '#5b2aa8'); g.addColorStop(1,'#0a0318'); c.fillStyle = g; c.fillRect(0,0,W,H);
      c.save(); c.translate(cx,cy); c.rotate(t*.35); c.globalCompositeOperation = 'lighter'; c.fillStyle = rev ? 'rgba(255,240,180,.2)' : `rgba(200,160,255,${.05+k*.18})`; for(let i=0;i<16;i++){ const a=i/16*6.283,w=.09; c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(a-w)*W,Math.sin(a-w)*W); c.lineTo(Math.cos(a+w)*W,Math.sin(a+w)*W); c.fill(); } c.restore();
      const put = (im,s,al=1) => { s *= base; c.globalAlpha = al; c.drawImage(im, cx-im.width*s/2, cy-im.height*s*.5, im.width*s, im.height*s); c.globalAlpha = 1; };
      if(!rev){ const flick = Math.sin(t*t*9) > 0, sh = k*7; c.save(); c.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh); if(t < .7) put(A,1); else put(k > .45 && flick ? Bs : As, 1+(k>.45&&flick?.06:0)); if(t < 1.1) put(As,1,clamp((t-.3)/.7,0,1)); c.restore(); if(t > 2.25){ c.globalAlpha = clamp((t-2.25)/.35,0,1); c.fillStyle = '#fff'; c.fillRect(0,0,W,H); } }
      else{ const u = t-2.6, z = 1+Math.max(0,.35-u)*1.4; if(!boom){ boom = true; window.CFSound.play('boom'); window.CFSound.play('coq'); setTimeout(()=>window.CFSound.play('win'),500); haptic('success'); $('#evoTitle').textContent = tl(T.title).toUpperCase(); $('#evoText').innerHTML = `${tl('Nouvelle technique')}${colon()} <b>${tl(EVOS.find(e=>e.id===to).perk)}</b>`; setTimeout(()=>$('#evoOk').classList.remove('hidden'),700); }
        put(u < 1.6 ? B : Bh, z*(1+Math.sin(t*3)*.008)); for(const b of bits){ const d = (60+b.v*46)*dpr*.6*(1-Math.exp(-u*2.2)), al = clamp(2.4-u,0,1); if(al<=0) continue; c.globalAlpha = al; c.fillStyle = b.h>.5?'#fff3b0':T.col; c.beginPath(); c.ellipse(cx+Math.cos(b.a)*d, cy+Math.sin(b.a)*d*.8+u*u*22, b.s*2, b.s*.8, b.a+u*4, 0, 6.3); c.fill(); } c.globalAlpha = clamp(1-u*2.4,0,1); c.fillStyle = '#fff'; c.fillRect(0,0,W,H); }
      c.globalAlpha = 1; if(!done) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    $('#evoOk').onclick = () => { done = true; cancelAnimationFrame(raf); ov.classList.remove('show'); ov.setAttribute('aria-hidden','true'); then(); };
  }

  function renderProfile(){
    if(!$('#profileLevel')) return;
    const lvl = levelFromXp(profile.xp);
    const floor = xpFloor(lvl), ceil = xpCeil(lvl);
    const pct = clamp(((profile.xp-floor)/(ceil-floor))*100,0,100);
    $('#profileLevel').textContent = lvl;
    $('#profileTitle').textContent = tr('titles')[Math.min(4,Math.floor((lvl-1)/3))];
    $('#xpFill').style.width = `${pct}%`;
    $('#xpText').textContent = `${profile.xp-floor} / ${ceil-floor} XP`;
    $('#statWins').textContent = profile.wins;
    $('#statLosses').textContent = profile.losses;
    $('#statLadder').textContent = `${profile.ladder}/${LADDER.length}`;
    $('#statFeathers').textContent = profile.feathers;
    const achRoot = $('#achievementGrid');
    achRoot.innerHTML = Object.entries(ACHIEVEMENTS).map(([id,a]) => {
      const unlocked = !!profile.achievements[id];
      const copy = a[lang];
      return `<div class="achievement ${unlocked?'':'locked'}"><span class="ach-ico">${unlocked?a.icon:'🔒'}</span><span><b>${copy[0]}</b><small>${copy[1]}</small></span></div>`;
    }).join('');
    $('#rulesList').innerHTML = tr('rules').map(r => `<div class="rule-row"><span>${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div></div>`).join('');
      renderEvos($('#profileEvos'));
  }

  // ── Vignette vivante du menu ──────────────────────────────────
  let heroRaf = 0, heroBg = null, heroKey = '';
  function heroLoop(){
    cancelAnimationFrame(heroRaf); if(currentScreen !== 'menu') return;
    const cv = $('#heroCanvas'), c = cv.getContext('2d'), W = cv.width, H = cv.height, me = currentForm(), foe = LADDER[Math.min(LADDER.length-1, profile.ladder)], key = me+foe;
    if(key !== heroKey){ heroKey = key; heroBg = document.createElement('canvas'); heroBg.width = W; heroBg.height = H; window.CFStages.thumb(heroBg, F[foe].stage); }
    const G = H*.9, z = H/292, st = (f,s,t) => ({ time:t, sway:Math.sin(t*1.3)*.12, mood:0, blink:t%3.4<.12?1:0, face:s }); let n = 0;
    const draw = now => {
      heroRaf = requestAnimationFrame(draw); if(document.hidden || $('#modalOverlay').classList.contains('show') || n++ % 2) return; const t = now/1000;
      c.setTransform(1,0,0,1,0,0); c.drawImage(heroBg,0,0);
      for(const [id,x,s] of [[foe,W*.76,-1],[me,W*.27,1]]){ const f = F[id]; c.setTransform(z,0,0,z,x,G); c.fillStyle='rgba(10,4,26,.4)'; c.beginPath(); c.ellipse(0,1,f.w*1.8,6,0,0,7); c.fill(); window.CFFighters.draw(c,id,window.CFAnim.idle({},f.fam,t+(s<0?.8:0),0),st(f,s,t)); }
      c.setTransform(1,0,0,1,0,0);
    };
    heroRaf = requestAnimationFrame(draw);
  }

  // ══ COMBAT ═════════════════════════════════════════════════════
  // Mesuré par simulation : facile se gagne, moyen se dispute, dur se mérite.
  const DIFFS = {
    easy:   { label:'FACILE', ai:.12, pow:.62, hp:.9,  xp:.7 },
    medium: { label:'MOYEN',  ai:.73, pow:1.22, hp:1.08,  xp:1 },
    hard:   { label:'DUR',    ai:1, pow:1.5, hp:1.17, xp:1.8 }
  };
  const QUOTES = {
    noir:['Cette basse-cour est trop petite pour deux.','Retourne pondre, Francis.','Ma place… est à toi…'], lapin:['Je pique comme une abeille, je bondis comme… moi.','Dring ! Fin du match.','Je suis… dans les choux.'], croco:['Bienvenue dans mon marais, amuse-bouche.','Clac. Bon appétit.','Des larmes… de vrai croco.'], taureau:['Du rouge sur la crête ? Mauvaise idée.','Olé.','J’ai vu… trente-six coqs.'],
    chat:['J’ai toujours aimé le poulet.','Miaou. Ronron. K.O.','Il me reste… huit vies !'],
    chien:['Grrr… personne n’entre dans ma casse.','Va chercher ! …ta dignité.','Kaï kaï kaï !'], singe:['Ouh ouh ! Le temple n’aime pas les plumes !','Tu glisses comme une peau de banane.','Même mes bananes… sont vexées.'],
    elephant:['Je n’oublie jamais un visage. Surtout écrasé.','J’ai marché sur quelque chose ?','Battu… par un poids plume ?!'], chef:['Ce soir, coq au vin !','Service ! Un coq bien cuit !','Je me mets… aux légumes.'], majeste:['À genoux, volaille !','La couronne reste sur ma tête.','Le roi est mort… vive le Roi !']
  };
  let rtBound = false, rtActive = false, rtMode = 'fight', rtDiff = 'medium', rtOpponent = 'noir';

  const isOpen = i => i === 0 || (isHolder && profile.ladder >= i);

  function openSelect(mode){
    rtMode = mode; bindRtControls();
    $('#selectTitle').textContent = tl('L’ÉCHELLE DES RIVAUX');
    $('#selectIntro').textContent = tl('Dix rivaux à vaincre, dans l’ordre. Un niveau gagné se rejoue autant que tu veux.');
    renderDiff(); renderEvos($('#selectEvos')); renderRoster(); showScreen('select');
  }
  function renderDiff(){ $$('#diffRow .diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === rtDiff)); }

  const thumbs = {};
  function renderRoster(){
    const root = $('#fightRoster');
    root.innerHTML = LADDER.map(id => { const i = LADDER.indexOf(id), f = F[id], ok = isOpen(i), won = profile.ladder > i;
      return `<button class="rival ${ok?'':'locked'} ${ok&&!won?'next':''} ${i>=LADDER.length-2?'wide':''} ${id==='majeste'?'boss':''}" type="button" data-rival="${id}">
        <canvas width="${i>=LADDER.length-2?760:380}" height="250"></canvas><span class="rank">${i+1}</span>
        <span class="medal">${profile.hard[id]?'💀':won?'✅':ok?'':lockSvg(false)}</span>
        <span class="rival-text"><b>${tl(f.name)}</b><small>${ok ? tl(f.title) : !isHolder ? tl('Réservé aux holders $FRANC') : tl('Bats d’abord le rival précédent')}</small></span></button>`; }).join('');
    $$('[data-rival]',root).forEach(b => { const id = b.dataset.rival, i = LADDER.indexOf(id), cv = $('canvas',b);
      b.addEventListener('click', () => { if(!isOpen(i)){ if(!isHolder) showHolderModal(); else toast(tl('Bats d’abord le rival précédent')); return; } rtOpponent = id; askRotate(); });
      // Une vignette par image affichée : l'écran s'ouvre sans à-coup
      requestAnimationFrame(() => setTimeout(() => { const ok = isOpen(i), k = id+ok; if(!thumbs[k]){ const t = thumbs[k] = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; window.CFStages.thumb(t, F[id].stage); const p = document.createElement('canvas'); p.width = 300; p.height = 290; portrait(p,id,{ flip:true, silhouette: ok ? null : '#0b0319' }); const c = t.getContext('2d'); if(!ok){ c.fillStyle = 'rgba(40,16,84,.38)'; c.fillRect(0,0,t.width,t.height); } c.drawImage(p, t.width-(id==='majeste'?480:292), t.height-278); } cv.getContext('2d').drawImage(thumbs[k],0,0); }, i*30)); });
  }

  function askRotate(){
    if(window.matchMedia('(orientation: landscape)').matches){ startFight(); return; }
    $('#rotateOverlay').classList.add('show'); $('#rotateOverlay').setAttribute('aria-hidden','false');
  }
  function closeRotate(){ $('#rotateOverlay').classList.remove('show'); $('#rotateOverlay').setAttribute('aria-hidden','true'); }

  function startFight(){
    closeRotate(); if(!window.CFTuto.seen()){ startTuto(startFight); return; } if(rtMode === 'street'){ startStreet(); return; }
    const d = DIFFS[rtDiff], id = rtOpponent;
    $('#rtLadderBadge').textContent = `${tl(d.label)} — ${tl(F[id].name).toUpperCase()}`;
    window.CFSound.set(soundEnabled); window.CFSound.unlock(); rtActive = true; showScreen('realtime');
    ChickenArena.start({ canvas:$('#rtCanvas'), mode:'duel', playerId:currentForm(), enemyId:id,
      enemy:{ ai:d.ai, pow:d.pow, hp:Math.round(F[id].hp*d.hp) }, time:90, best:2, assist: rtDiff === 'easy', onEnd:rtOnEnd });
    setTimeout(() => rtActive && toast(`💬 ${tl(QUOTES[id][0])}`), 2500);
  }

  // ── Tutoriel et carnet de coups ───────────────────────────────
  function startTuto(then){
    closeRotate(); $('#rtLadderBadge').textContent = tl('TUTORIEL'); window.CFSound.set(soundEnabled); window.CFSound.unlock(); rtActive = true; showScreen('realtime');
    ChickenArena.start({ canvas:$('#rtCanvas'), mode:'tutorial', playerId:currentForm(), enemyId:'noir', vs:false, onEvent:window.CFTuto.event }); ChickenArena._test.skip();
    window.CFTuto.start({ form:currentForm(), onDone(){ window.ChickenArena.stop(); rtActive = false; then(); } });
  }
  const KEYCAP = { L:['BEC','peck'], H:['AILE','wing'], K:['PATTE','kick'] };
  const cap = l => `<kbd class="k-${KEYCAP[l][1]}">${tl(KEYCAP[l][0])}</kbd>`;
  const SIMPLE = [['▲','L','Uppercut'],['▲','H','Saut périlleux'],['▼','K','Pirouette'],['▼','H','Projectile'],['▶','L','Charge (de loin)']];
  function openBook(){
    if(rtActive) window.ChickenArena.pause(true); const row = (keys,name,desc) => `<div class="move"><span class="keys">${keys}</span><b>${name}</b>${desc?`<small>${desc}</small>`:''}</div>`;
    showModal(`<h2>📖 ${tl('CARNET DE COUPS')}</h2>
      <h3>${tl('Enchaînements : l’un après l’autre')}</h3>${COMBOS.filter(c=>c.seq).map(c=>row([...c.seq].map(cap).join('<i>›</i>'),tl(c.name),tl(c.desc))).join('')}
      <h3>${tl('Coups doubles : ensemble, un tiers de jauge')}</h3>${COMBOS.filter(c=>c.duo).map(c=>row([...c.duo].map(cap).join('<i>+</i>'),tl(c.name),tl(c.desc))).join('')}
      <h3>${tl('Coup fatal : jauge pleine')}</h3>${row(`<kbd class="k-egg">${tl('ŒUF')}</kbd>`,tl(EVOS.find(e=>e.id===currentForm()).perk),'')}
      <h3>${tl('Coups dirigés')}</h3>${SIMPLE.map(([d,l,n])=>row(`<kbd>${d}</kbd><i>+</i>${cap(l)}`,tl(n),'')).join('')}
      <div class="modal-actions book-end"><button class="modal-btn green" data-modal-action="close">${tl(rtActive?'REPRENDRE':'FERMER')}</button></div>`);
    $('#modalContent').scrollTop = 0;
  }

  function award(id){ if(profile.achievements[id]) return; profile.achievements[id] = true; const a = ACHIEVEMENTS[id]; setTimeout(() => toast(`${a.icon} ${tr('newAchievement')}${colon()} ${a[lang][0]}`), 1200); }

  function rtOnEnd(r){
    rtActive = false; const d = DIFFS[rtDiff], id = rtOpponent, i = LADDER.indexOf(id), before = evoIndex(), from = currentForm(); let gain = 10;
    if(++profile.fights >= 10) award('veteran');
    if(r.win){
      gain = Math.round((60 + i*18) * d.xp); profile.xp += gain; profile.feathers += Math.round(gain/3); profile.wins++; profile.streak++; profile.bestStreak = Math.max(profile.bestStreak, profile.streak);
      award('firstWin'); if(profile.bestStreak >= 3) award('streak3'); if(r.flawless) award('perfect'); if(rtDiff === 'hard'){ award('tactician'); profile.hard[id] = true; } if(id === 'elephant') award('elephant'); if(id === 'majeste') award('royal');
      if(profile.ladder === i) profile.ladder = i+1;
    }else{ profile.losses++; profile.streak = 0; profile.xp += gain; }
    const after = evoIndex(); if(after > before) profile.form = EVOS[after].id; if(after === 4) award('phenix'); saveProfile(); renderProfile(); heroKey = '';
    const more = r.win && i < LADDER.length-1 && isOpen(i+1);
    const show = () => {
      if(r.win){ confetti(); haptic('success'); if(after === before) window.CFSound.play('win'); }else{ window.CFSound.play('lose'); haptic('error'); }
      showModal(`<img class="result-rooster" src="assets/francis-${r.win?'happy':'sad'}.webp" alt="">
        <h2>${r.win ? tr('victory') : 'GAME OVER'}</h2><p>💬 « ${tl(QUOTES[id][r.win?2:1])} »</p>
        <div class="reward-line"><span class="reward-chip">+${gain} XP</span>${r.win?`<span class="reward-chip">🪶 +${Math.round(gain/3)}</span>`:''}</div>
        <div class="modal-actions">${more?`<button class="modal-btn green" data-modal-action="next">${tl('RIVAL SUIVANT')}${colon()} ${tl(F[LADDER[i+1]].name)}</button>`:''}
          ${r.win&&!isHolder?`<button class="modal-btn green" data-modal-action="wallet">${tl('DÉBLOQUER LA SUITE')}</button>`:''}
          <button class="modal-btn ${more?'purple':'green'}" data-modal-action="retry">${tl(r.win?'REJOUER':'REVANCHE')}</button>
          <button class="modal-btn purple" data-modal-action="select">${tl('CHOISIR UN ADVERSAIRE')}</button>
          <button class="modal-btn orange" data-modal-action="menu">${tr('menu')}</button></div>`);
    };
    after > before ? evolve(from, EVOS[after].id, show) : show();
  }

  /** Retour pendant un combat : pause, confirmation puis GAME OVER. */
  function rtBack(){
    if(!rtActive){ goMenu(); return; } window.ChickenArena.pause(true);
    if(window.CFTuto.active()){ window.CFTuto.stop(); window.ChickenArena.stop(); rtActive = false; goMenu(); return; }
    showModal(`<div class="modal-ico">🏳️</div><h2>${tl('ABANDON DU COMBAT ?').replace(' ?','&nbsp;?')}</h2><p>${tl('Quitter maintenant compte comme une défaite.')}</p>
      <div class="modal-actions"><button class="modal-btn orange" data-modal-action="forfeit">${tl('OUI, J’ABANDONNE')}</button>
      <button class="modal-btn purple" data-modal-action="close">${tl('CONTINUER LE COMBAT')}</button></div>`);
  }
  function rtForfeit(){
    window.ChickenArena.stop(); rtActive = false; profile.losses++; profile.streak = 0; saveProfile(); renderProfile(); window.CFSound.play('lose'); haptic('error');
    showModal(`<img class="result-rooster" src="assets/francis-sad.webp" alt=""><h2>GAME OVER</h2><p>${tl('Tu as abandonné le combat.')}</p>
      <div class="modal-actions"><button class="modal-btn green" data-modal-action="retry">${tl('REJOUER')}</button>
      ${rtMode==='street'?'':`<button class="modal-btn purple" data-modal-action="select">${tl('CHOISIR UN ADVERSAIRE')}</button>`}
      <button class="modal-btn orange" data-modal-action="menu">${tr('menu')}</button></div>`);
  }

  // Dans la rue, deux bons coups suffisent, quelle que soit la forme du coq.
  const streetPow = id => 2.3 * (.7 + F[id].pow * .3) / F[id].pow;

  // ── La Street ─────────────────────────────────────────────────
  function streetLoad(on){ $('#streetLoad').classList.toggle('hidden', !on); }
  function openStreet(){ window.CFStreet3D.load(); bindRtControls(); rtMode = 'street'; askRotate(); }
  async function startStreet(){
    rtActive = true; showScreen('realtime'); $('#rtLadderBadge').textContent = tl('LA STREET'); streetLoad(true);
    // La 3D arrive en une seconde environ ; au-delà de huit, on part avec le décor 2D
    await Promise.race([window.CFStreet3D.load(), new Promise(r => setTimeout(r, 8000))]); streetLoad(false);
    if(!rtActive || rtMode !== 'street') return;
    const lives = window.CFStreet.livesFor(isHolder), best = EVOS[evoIndex()].id;   // toujours la meilleure forme débloquée
    rtMode = 'street'; rtActive = true;
    $('#rtLadderBadge').textContent = `${tl('LA STREET')} — ${lives} ${lives > 1 ? L('VIES','LIVES') : L('VIE','LIFE')}`;
    window.CFSound.set(soundEnabled); window.CFSound.unlock(); showScreen('realtime');
    ChickenArena.start({ canvas:$('#rtCanvas'), mode:'street', lives, playerId:best, player:{ hp:260, pow:streetPow(best), def:1.35 }, onEnd:streetOnEnd });
    setTimeout(() => rtActive && toast(tl('🌃 Avance pour réveiller la faune. Ramasse ce qui tombe.')), 1700);
  }
  function renderStreetBest(){
    const el = $('#streetSub'); if(!el) return;
    const best = window.CFStreet.best();
    el.textContent = best > 0
      ? L(`Record : ${best} ennemi${best>1?'s':''} éliminé${best>1?'s':''}`, `Best: ${best} ${best>1?'enemies':'enemy'} down`)
      : tl('La faune de la nuit t’attend — avance, ramasse, survis');
  }

  function streetOnEnd(r){
    rtActive = false;
    const gain = Math.round(r.killed * 12 + r.tier * 25);
    profile.xp += gain; profile.feathers += Math.round(gain/4);
    if(r.killed >= 25) award('street25');
    saveProfile(); renderProfile();
    const record = window.CFStreet.save(r.killed);
    renderStreetBest();
    window.CFSound.play(record ? 'win' : 'lose'); if(record) confetti(); haptic('error');
    showModal(`<div class="modal-ico">${record ? '🏆' : '🌃'}</div>
      <h2>${tl(record ? 'NOUVEAU RECORD !' : 'FIN DE PARCOURS')}</h2>
      <p>${L(`Tu as descendu <b>${r.metres ?? 0} m</b> de rue et laissé <b>${r.killed}</b> corps derrière toi.`,`You walked <b>${r.metres ?? 0} m</b> down the street and left <b>${r.killed}</b> bodies behind.`)}</p>
      ${record ? '' : `<p style="font-size:12px;color:var(--muted);margin-top:-6px">${L('Ton record :','Your best:')} <b>${window.CFStreet.best()}</b></p>`}
      <div class="reward-line"><span class="reward-chip">+${gain} XP</span><span class="reward-chip">🪶 +${Math.round(gain/4)}</span></div>
      <div class="modal-actions">
        <button class="modal-btn green" data-modal-action="retry">${tl('RETOURNER DANS LA RUE')}</button>
        <button class="modal-btn purple" data-modal-action="menu">${tr('menu')}</button>
      </div>`);
  }

  function bindRtControls(){
    if(rtBound) return; rtBound = true;
    const press = (key,on) => window.ChickenArena?.setTouch(key,on);
    // Croix : le pouce glisse d'une flèche à l'autre sans se lever, diagonales comprises
    const pad = $('#rtPad'), dirs = new Map(); let padId = null;
    $$('.rt-dir',pad).forEach(b => dirs.set(b.dataset.dir,b));
    const steer = e => { const r = pad.getBoundingClientRect(), x = (e.clientX-r.left-r.width/2)/(r.width/2), y = (e.clientY-r.top-r.height/2)/(r.height/2), m = Math.hypot(x,y); set({ right:m>.22&&x>m*.42, left:m>.22&&x<-m*.42, down:m>.22&&y>m*.5, up:m>.3&&y<-m*.5 }); };
    const set = o => dirs.forEach((b,d) => { const on = !!o[d]; if(b.classList.contains('on') !== on){ b.classList.toggle('on',on); press(d,on); } });
    pad.addEventListener('pointerdown', e => { e.preventDefault(); padId = e.pointerId; try{ pad.setPointerCapture(padId); }catch{} steer(e); });
    pad.addEventListener('pointermove', e => { if(e.pointerId === padId) steer(e); });
    ['pointerup','pointercancel','lostpointercapture'].forEach(t => pad.addEventListener(t, e => { if(e.pointerId === padId){ padId = null; set({}); } }));
    // Toute la zone est tactile : le bouton le plus proche répond, et un pouce
    // posé entre BEC et un voisin appuie sur les deux (coup double).
    const zone = $('#rtButtons'), atk = $$('.rt-atk', zone), held = new Map();
    const pickBtns = (x,y,slide) => {
      const d = atk.filter(b => !b.disabled).map(b => { const r = b.getBoundingClientRect(); return { b, r:r.width/2, d:Math.hypot((x-r.left-r.width/2)/(r.width/2), (y-r.top-r.height/2)/(r.height/2)) }; }).sort((p,q) => p.d-q.d);
      if(!d[0] || d[0].d > 1.6) return []; const [p,q] = d, pair = !slide && q && q.d-p.d < .32 && [p,q].some(o => o.b.dataset.btn === 'light') && [p,q].every(o => o.b.dataset.btn !== 'super');
      return pair ? [p.b,q.b] : [p.b];
    };
    const apply = (id,next) => { const prev = held.get(id) || []; prev.filter(b => !next.includes(b)).forEach(b => { b.classList.remove('on'); press(b.dataset.btn,false); }); next.filter(b => !prev.includes(b)).forEach(b => { b.classList.add('on'); press(b.dataset.btn,true); }); next.length ? held.set(id,next) : held.delete(id); };
    zone.addEventListener('pointerdown', e => { e.preventDefault(); try{ zone.setPointerCapture(e.pointerId); }catch{} apply(e.pointerId, pickBtns(e.clientX,e.clientY,false)); });
    zone.addEventListener('pointermove', e => { const h = held.get(e.pointerId); if(!h || h.length > 1) return; const n = pickBtns(e.clientX,e.clientY,true); if(n[0] && n[0] !== h[0]) apply(e.pointerId,n); });
    ['pointerup','pointercancel','lostpointercapture'].forEach(t => zone.addEventListener(t, e => apply(e.pointerId,[])));
    $('#rtBackBtn').addEventListener('click', rtBack);
    // Le bouton ŒUF suit la jauge de super : grisé, puis clignotant à 100 %.
    setInterval(() => {
      $('.rt-controls').classList.toggle('dim', rtActive && !!window.ChickenArena?.inIntro());
      const btn = $('#eggBtn');
      if(!btn || !rtActive || !window.ChickenArena) return;
      // Le bouton s'allume aussi quand un avantage est en main : il sert
      // alors à le déclencher, par un appui long.
      const held = window.ChickenArena.heldWeapon?.() || null;
      const ready = window.ChickenArena.playerMeter() >= 100 || !!held;
      btn.disabled = !ready;
      btn.classList.toggle('ready', ready);
      const lbl = btn.querySelector('b');
      if(lbl) lbl.textContent = tl(held ? held.name : 'ŒUF');
      btn.firstChild.textContent = held ? held.icon : '🥚';
    }, 200);
    $$('#diffRow .diff-btn').forEach(b => b.addEventListener('click', () => {
      rtDiff = b.dataset.diff; renderDiff();
    }));
    $('#rotateOkBtn').addEventListener('click', startFight);
    $('#rotateSkipBtn').addEventListener('click', startFight);
  }

  function shareResult(){
    const text = tr('shareWin');
    const url = `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(text)}`;
    try{ if(tg?.openTelegramLink) tg.openTelegramLink(url); else window.open(url,'_blank','noopener'); }catch{ window.open(url,'_blank','noopener'); }
  }

  function toast(message){
    const el = $('#toast'); el.textContent = message; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2300);
  }

  function confetti(){
    const root=$('#confetti'); root.innerHTML='';
    for(let i=0;i<42;i++){
      const piece=document.createElement('span'); piece.className='confetti-piece';
      piece.style.left=`${Math.random()*100}%`; piece.style.animationDelay=`${Math.random()*.7}s`;
      piece.style.animationDuration=`${1.8+Math.random()*1.5}s`; piece.style.setProperty('--drift',`${-70+Math.random()*140}px`);
      piece.style.background=[ '#ffd54a','#c084fc','#22c55e','#38bdf8','#ef4444' ][i%5];
      root.appendChild(piece);
    }
    setTimeout(()=>root.innerHTML='',3600);
  }

  function toggleSound(){
    soundEnabled = !soundEnabled; localStorage.setItem(STORAGE.sound, JSON.stringify(soundEnabled)); window.CFSound.set(soundEnabled);
    $('#soundBtn').textContent = soundEnabled ? '🔊' : '🔇'; if(soundEnabled) window.CFSound.play('move');
  }

  function haptic(type){
    try{
      if(type==='success'||type==='error') tg?.HapticFeedback?.notificationOccurred(type);
      else tg?.HapticFeedback?.impactOccurred(type);
    }catch{}
  }

  function bindEvents(){
    $('#profileBtn').addEventListener('click', () => { renderProfile(); showScreen('profile'); });
    $('#realtimeBtn').addEventListener('click', () => openSelect('fight'));
    $('#streetBtn').addEventListener('click', openStreet);
    $('#bookBtn').addEventListener('click', openBook); $('#rtBookBtn').addEventListener('click', openBook);
    $('#tutoBtn').addEventListener('click', () => { const m = rtMode; startTuto(() => { screenStack = ['menu']; showScreen('select', false); openSelect(m); }); });
    $('#tutoSkip').addEventListener('click', () => window.CFTuto.finish()); $('#tutoNext').addEventListener('click', () => window.CFTuto.next());
    $('#duelOnlineBtn').addEventListener('click', () => toast(tl('Duel en ligne : bientôt disponible !')));
    $('#walletBtn').addEventListener('click', goWallet);
    $('#flagFr').addEventListener('click', () => setLang('fr'));
    $('#flagEn').addEventListener('click', () => setLang('en'));
    $('#backBtn').addEventListener('click', goBack);
    $('#soundBtn').addEventListener('click', toggleSound);
    $$('.menu-btn').forEach(b => b.addEventListener('pointerdown', () => { window.CFSound.play('move'); haptic('light'); }));
    $('#modalOverlay').addEventListener('click', e => { if(e.target === e.currentTarget && (rtActive || currentScreen !== 'realtime')) closeModal(); });
    $('#modalContent').addEventListener('click', e => { const b = e.target.closest('[data-modal-action]'); if(b) ACTIONS[b.dataset.modalAction]?.(); });
    document.addEventListener('keydown', e => {
      if(e.key !== 'Escape') return;
      if($('#modalOverlay').classList.contains('show')){ if(rtActive || currentScreen !== 'realtime') closeModal(); }
      else if(currentScreen === 'realtime') rtBack(); else if(currentScreen !== 'menu') goBack();
    });
    // Portefeuille relié sur la page wallet (même origine) : repris au retour.
    window.addEventListener('focus', refreshAccess);
    window.addEventListener('storage', e => { if(e.key && e.key.startsWith('flc_')) refreshAccess(); });
    document.addEventListener('visibilitychange', () => { if(!document.hidden) refreshAccess(); });
  }

  function initPwa(){ if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {}); }

  function init(){
    initTelegram(); bindEvents(); applyLanguage(); heroLoop(); detectHolder(); initPwa();
    document.fonts?.load('30px Bangers');       // la police du HUD doit être prête avant le premier combat
  }
  document.addEventListener('DOMContentLoaded', init);
})();
