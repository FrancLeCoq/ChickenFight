(() => {
  'use strict';

  const tg = window.Telegram?.WebApp;
  const WALLET_PAGE = 'https://franclecoq.github.io/Wallet/connect-wallet.html';
  const BACKEND = 'https://mubqtnqulpyehkgubhnh.supabase.co/functions/v1';
  const STORAGE = {
    lang: 'flc_lang',
    holder: 'flc_holder',
    balance: 'flc_balance',
    reason: 'flc_reason',
    walletLinked: 'flc_walletLinked',
    profile: 'flc_fight_profile_v1',
    sound: 'flc_fight_sound'
  };

  const I18N = {
    fr: {
      tagline: 'Entraîne ton coq. Défie le poulailler. Deviens champion.',
      training: 'ENTRAÎNEMENT', trainingSub: 'Combat gratuit contre le Valet',
      campaign: 'CAMPAGNE ROYALE', campaignSub: 'Valet, Reine puis Roi',
      arena: 'ARÈNE CLASSÉE', arenaSub: 'Grimpe dans le classement local',
      duel: 'DUEL LOCAL', duelSub: 'Deux joueurs, un téléphone',
      profile: 'MON COQ', profileSub: 'Progression, trophées et statistiques',
      free: 'GRATUIT', holderMode: 'MODE HOLDER',
      campaignIntro: 'Bats la cour royale et récupère ses combattants.',
      arenaIntro: 'Choisis ton combattant et affronte une IA qui devient plus forte avec ton rang.',
      duelIntro: 'Chaque joueur choisit son coq puis ses actions en secret.',
      rating: 'COTE', league: 'LIGUE', streak: 'SÉRIE',
      enterArena: 'ENTRER DANS L’ARÈNE', player: 'JOUEUR', startDuel: 'COMMENCER LE DUEL',
      level: 'NIVEAU', wins: 'VICTOIRES', losses: 'DÉFAITES', feathers: 'PLUMES',
      achievements: 'TROPHÉES', howToPlay: 'COMMENT JOUER ?', round: 'TOUR',
      fightGo: 'COMBAT !', koBanner: 'K.O. !',
      padDefense: 'Défense · Déplacement', padAttack: 'Attaque',
      chooseAction: 'CHOISIS TON ACTION', quitFight: 'Abandonner le combat',
      walletConnected: '✅ Connecté', walletNoFranc: '⚠️ Connecté — aucun $FRANC', walletNotConnected: 'Non connecté',
      holderStatus: '<b>Entraînement</b> et <b>1er combattant de chaque mode</b> : gratuits pour tous<br><b>Holders $FRANC</b> : tous les combattants à débloquer + 4 vies dans La Street',
      nonHolderStatus: '<b>Entraînement</b> et <b>1er combattant de chaque mode</b> : gratuits pour tous<br><b>Holders $FRANC</b> : tous les combattants à débloquer + 4 vies dans La Street',
      holderOnlyTitle: 'RÉSERVÉ AUX HOLDERS',
      holderOnlyText: 'Cette fonctionnalité est réservée aux détenteurs de <b>$FRANC</b>.<br>Connecte ton wallet pour la débloquer.',
      connectWallet: '👛 CONNECTER LE WALLET', close: 'FERMER',
      lockedFighter: 'Combattant à débloquer dans la Campagne Royale.',
      stageLocked: 'Bats d’abord le combattant précédent.',
      stageComplete: 'VAINCU', stageFight: 'COMBATTRE',
      opponentValet: 'Le Valet teste tes réflexes.', opponentReine: 'La Reine anticipe tes habitudes.', opponentRoi: 'Le Roi encaisse et frappe très fort.',
      passPhone: 'PASSE LE TÉLÉPHONE', passToP2: 'Joueur 2, ne regarde pas le choix du Joueur 1.', passToP1: 'Joueur 1, ne regarde pas le choix du Joueur 2.', ready: 'JE SUIS PRÊT',
      victory: 'VICTOIRE !', defeat: 'DÉFAITE…', draw: 'MATCH NUL',
      victoryText: 'Le coq est heureux : le poulailler a un nouveau champion !',
      defeatText: 'Francis pleure… mais il reviendra plus fort au prochain combat.',
      drawText: 'Les deux coqs sont encore debout. Quel combat !',
      xp: 'XP', replay: 'REJOUER', menu: 'MENU', continue: 'CONTINUER', share: 'PARTAGER',
      newFighter: 'NOUVEAU COMBATTANT DÉBLOQUÉ',
      newAchievement: 'Nouveau trophée',
      actionLocked: 'Combattant réservé aux holders de $FRANC.',
      notEnoughEnergy: 'Pas assez d’énergie.', specialNotReady: 'La jauge spéciale doit être pleine.',
      abandonConfirm: 'Abandonner le combat ?', yesAbandon: 'OUI, ABANDONNER', cancel: 'ANNULER',
      modeTraining: 'ENTRAÎNEMENT', modeCampaign: 'CAMPAGNE', modeArena: 'ARÈNE', modeDuel: 'DUEL LOCAL',
      selectFighter: 'Choisis un combattant.',
      shareWin: '🐓 Je viens de gagner un combat dans ChickenFight ! Qui ose me défier ? 🔥',
      titles: ['Coq débutant','Combattant du poulailler','Coq aguerri','Champion de la basse-cour','Coq légendaire'],
      leagues: ['Bronze','Argent','Or','Diamant','Légende'],
      passives: {
        francis: 'Rage : +15% de dégâts sous 35 PV',
        valet: 'Agile : première esquive gratuite',
        reine: 'Stratège : la garde recharge davantage',
        roi: 'Forteresse : garde renforcée'
      },
      actions: {
        peck: ['COUP DE BEC','Piqué rapide et fiable, recharge les jauges'],
        guard: ['GARDE','Ailes repliées : réduit fortement les dégâts'],
        crow: ['COCORICO','Gonfle le torse : recharge et booste l’attaque'],
        wing: ['COUP D’AILE','Déploie les ailes, puissant mais moins précis'],
        dodge: ['RETOURNÉ','Salto acrobatique qui peut annuler l’attaque'],
        feint: ['COUP DE PATTE','Coup de griffe qui brise la garde adverse'],
        special: ['ŒUF EXPLOSIF','Ponte un œuf-bombe sur l’ennemi, jauge à 100%']
      },
      rules: [
        ['🕹️','Se déplacer','◀ ▶ pour avancer ou reculer, ▲ pour sauter, ▼ pour s’accroupir. Reculer = se mettre en garde.'],
        ['🥊','Bec ou poing','Coup rapide et sûr, idéal pour commencer un enchaînement.'],
        ['🦵','Patte','Touche plus loin. Bonne arme contre un adversaire qui avance.'],
        ['🪽','Aile','Le coup le plus fort, mais plus lent : à placer au bon moment.'],
        ['🥚','Œuf','Quand la jauge SUPER est pleine, le bouton clignote : c’est le coup fatal. Dans La Street, il sert aussi à utiliser l’arme ramassée.']
      ]
    },
    en: {
      tagline: 'Train your rooster. Challenge the coop. Become the champion.',
      training: 'TRAINING', trainingSub: 'Free fight against the Jack',
      campaign: 'ROYAL CAMPAIGN', campaignSub: 'Jack, Queen, then King',
      arena: 'RANKED ARENA', arenaSub: 'Climb your local ranking',
      duel: 'LOCAL DUEL', duelSub: 'Two players, one phone',
      profile: 'MY ROOSTER', profileSub: 'Progress, trophies and statistics',
      free: 'FREE', holderMode: 'HOLDER MODE',
      campaignIntro: 'Defeat the royal court and unlock its fighters.',
      arenaIntro: 'Choose your fighter and face an AI that grows stronger with your rating.',
      duelIntro: 'Each player secretly chooses a rooster and an action.',
      rating: 'RATING', league: 'LEAGUE', streak: 'STREAK',
      enterArena: 'ENTER THE ARENA', player: 'PLAYER', startDuel: 'START DUEL',
      level: 'LEVEL', wins: 'WINS', losses: 'LOSSES', feathers: 'FEATHERS',
      achievements: 'TROPHIES', howToPlay: 'HOW TO PLAY?', round: 'ROUND',
      fightGo: 'FIGHT!', koBanner: 'K.O.!',
      padDefense: 'Defence · Movement', padAttack: 'Attack',
      chooseAction: 'CHOOSE YOUR ACTION', quitFight: 'Forfeit the fight',
      walletConnected: '✅ Connected', walletNoFranc: '⚠️ Connected — no $FRANC', walletNotConnected: 'Not connected',
      holderStatus: '<b>Training</b> and the <b>first fighter of each mode</b>: free for everyone<br><b>$FRANC holders</b>: every fighter to unlock + 4 lives in The Street',
      nonHolderStatus: '<b>Training</b> and the <b>first fighter of each mode</b>: free for everyone<br><b>$FRANC holders</b>: every fighter to unlock + 4 lives in The Street',
      holderOnlyTitle: 'HOLDERS ONLY',
      holderOnlyText: 'This feature is reserved for <b>$FRANC</b> holders.<br>Connect your wallet to unlock it.',
      connectWallet: '👛 CONNECT WALLET', close: 'CLOSE',
      lockedFighter: 'Unlock this fighter in the Royal Campaign.',
      stageLocked: 'Defeat the previous fighter first.',
      stageComplete: 'DEFEATED', stageFight: 'FIGHT',
      opponentValet: 'The Jack tests your reflexes.', opponentReine: 'The Queen predicts your habits.', opponentRoi: 'The King absorbs punishment and hits hard.',
      passPhone: 'PASS THE PHONE', passToP2: 'Player 2, do not look at Player 1’s choice.', passToP1: 'Player 1, do not look at Player 2’s choice.', ready: 'I’M READY',
      victory: 'VICTORY!', defeat: 'DEFEAT…', draw: 'DRAW',
      victoryText: 'The rooster is happy: the coop has a new champion!',
      defeatText: 'Francis is crying… but he will come back stronger.',
      drawText: 'Both roosters are still standing. What a fight!',
      xp: 'XP', replay: 'REPLAY', menu: 'MENU', continue: 'CONTINUE', share: 'SHARE',
      newFighter: 'NEW FIGHTER UNLOCKED',
      newAchievement: 'New trophy',
      actionLocked: 'Fighter reserved for $FRANC holders.',
      notEnoughEnergy: 'Not enough energy.', specialNotReady: 'The special meter must be full.',
      abandonConfirm: 'Forfeit the fight?', yesAbandon: 'YES, FORFEIT', cancel: 'CANCEL',
      modeTraining: 'TRAINING', modeCampaign: 'CAMPAIGN', modeArena: 'ARENA', modeDuel: 'LOCAL DUEL',
      selectFighter: 'Choose a fighter.',
      shareWin: '🐓 I just won a ChickenFight! Who dares challenge me? 🔥',
      titles: ['Beginner Rooster','Coop Fighter','Seasoned Rooster','Barnyard Champion','Legendary Rooster'],
      leagues: ['Bronze','Silver','Gold','Diamond','Legend'],
      passives: {
        francis: 'Rage: +15% damage below 35 HP',
        valet: 'Agile: first dodge is free',
        reine: 'Tactician: guarding restores more energy',
        roi: 'Fortress: stronger guard'
      },
      actions: {
        peck: ['PECK','Fast reliable jab, charges both meters'],
        guard: ['GUARD','Wings tucked: greatly reduces damage'],
        crow: ['COCORICO','Puffs the chest: recharge and boost next hit'],
        wing: ['WING STRIKE','Wings unfold, powerful but less accurate'],
        dodge: ['BACKFLIP','Acrobatic flip that may avoid the attack'],
        feint: ['TALON KICK','A clawed kick that breaks the guard'],
        special: ['EGG BOMB','Lays an explosive egg on the enemy, meter 100%']
      },
      rules: [
        ['🕹️','Move','◀ ▶ to step forward or back, ▲ to jump, ▼ to crouch. Moving back = guarding.'],
        ['🥊','Peck or punch','Fast and safe, perfect to start a combo.'],
        ['🦵','Kick','Longer reach. Great against an opponent walking in.'],
        ['🪽','Wing','The strongest hit, but slower: pick the right moment.'],
        ['🥚','Egg','When the SUPER meter is full the button blinks: it is the finishing move. In The Street it also fires the weapon you picked up.']
      ]
    }
  };

  const CHARACTERS = {
    francis: { id:'francis', name:'Francis', image:'assets/francis-default.webp', hp:100, power:1, defense:1, speed:1, specialName:'Cocorico Fatal' },
    valet: { id:'valet', nameFr:'Le Valet', nameEn:'The Jack', image:'assets/valet.webp', hp:92, power:.95, defense:.94, speed:1.18, specialName:'Pluie de cartes' },
    reine: { id:'reine', nameFr:'La Reine', nameEn:'The Queen', image:'assets/reine.webp', hp:100, power:1, defense:1.08, speed:1.05, specialName:'Échec et Mat' },
    roi: { id:'roi', nameFr:'Le Roi', nameEn:'The King', image:'assets/roi.webp', hp:116, power:1.08, defense:1.16, speed:.88, specialName:'Décret Royal' }
  };

  // Personnages « riggés » : sprite découpé en couches animables séparément.
  // Les autres retombent proprement sur leur image unique.
  const CHARACTER_RIG = {
    francis: { body:'assets/francis-body.webp', head:'assets/francis-head.webp', tail:'assets/francis-tail.webp' }
  };

  const ACTIONS = {
    peck: { id:'peck', icon:'🥊', category:'basic', cost:0, premium:false, kind:'attack', accuracy:1, min:9, max:14 },
    guard: { id:'guard', icon:'🛡️', category:'defense', cost:0, premium:false, kind:'defense' },
    crow: { id:'crow', icon:'📣', category:'basic', cost:0, premium:false, kind:'support' },
    wing: { id:'wing', icon:'🪽', category:'tactical', cost:25, premium:true, kind:'attack', accuracy:.83, min:17, max:24 },
    dodge: { id:'dodge', icon:'🤸', category:'defense', cost:15, premium:true, kind:'defense' },
    feint: { id:'feint', icon:'🦵', category:'tactical', cost:15, premium:true, kind:'attack', accuracy:.96, min:7, max:11 },
    special: { id:'special', icon:'🥚', category:'special', cost:100, premium:false, kind:'attack', accuracy:.92, min:30, max:39 }
  };

  const ACHIEVEMENTS = {
    firstWin: { icon:'🥚', fr:['Premier sang','Remporter un premier combat'], en:['First win','Win your first fight'] },
    streak3: { icon:'🔥', fr:['Coq en feu','Gagner 3 combats de suite'], en:['On fire','Win 3 fights in a row'] },
    perfect: { icon:'💎', fr:['Sans une plume froissée','Gagner avec tous ses PV'], en:['Flawless','Win at full health'] },
    tactician: { icon:'🎭', fr:['Dur à cuire','Gagner un combat en difficulté DUR'], en:['Tough bird','Win a fight on HARD difficulty'] },
    royal: { icon:'👑', fr:['Roi du poulailler','Battre le Grand Maître'], en:['King of the coop','Defeat the Grand Master'] },
    veteran: { icon:'🏅', fr:['Vétéran','Disputer 10 combats'], en:['Veteran','Play 10 fights'] }
  };

  const defaultProfile = () => ({
    xp:0, level:1, wins:0, losses:0, draws:0, feathers:0,
    rating:1000, streak:0, bestStreak:0, campaign:0,
    achievements:{}, fights:0, actionCounts:{}, lastMode:'training'
  });

  let lang = localStorage.getItem(STORAGE.lang) || 'fr';
  let isHolder = safeJson(localStorage.getItem(STORAGE.holder), false);
  let francBalance = Number(localStorage.getItem(STORAGE.balance) || 0);
  let unlockReason = localStorage.getItem(STORAGE.reason) || null;
  let walletLinked = safeJson(localStorage.getItem(STORAGE.walletLinked), false);
  let profile = Object.assign(defaultProfile(), safeJson(localStorage.getItem(STORAGE.profile), {}));
  profile.achievements = profile.achievements || {};
  profile.actionCounts = profile.actionCounts || {};
  let soundEnabled = safeJson(localStorage.getItem(STORAGE.sound), true);

  let currentScreen = 'menu';
  let screenStack = [];
  let selectedArenaFighter = null;
  let duelSelections = { 1:null, 2:null };
  let battle = null;
  let toastTimer = null;
  let audioCtx = null;

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const tr = key => I18N[lang][key];
  const tl = window.CFText;                 // texte français → langue affichée (js/lang.js)
  const L = (fr, en) => lang === 'fr' ? fr : en;
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const randomInt = (min,max) => Math.floor(Math.random()*(max-min+1))+min;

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

  function characterName(id){
    const c = CHARACTERS[id];
    if(id === 'francis') return c.name;
    return lang === 'fr' ? c.nameFr : c.nameEn;
  }

  function unlockedFighters(){
    const list = ['francis'];
    if(profile.campaign >= 1) list.push('valet');
    if(profile.campaign >= 2) list.push('reine');
    if(profile.campaign >= 3) list.push('roi');
    return list;
  }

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

  // Re-read the shared localStorage (written by the wallet page on the same
  // origin) so a freshly linked wallet is recognized without a hard reload.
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
    ['campaign','arena','duel'].forEach(mode => {
      const el = document.querySelector(`[data-lock-for="${mode}"]`);
      if(el) el.innerHTML = lockSvg(isHolder);
      // Le bouton suit l'état du cadenas : vert quand le mode est débloqué.
      const btn = document.querySelector(`[data-open-mode="${mode}"]`);
      if(btn) btn.classList.toggle('unlocked', isHolder);
    });
    const bar = $('#statusBar');
    bar.className = `status-bar ${isHolder ? 'franc' : 'no-franc'}`;
    bar.innerHTML = isHolder ? tr('holderStatus') : tr('nonHolderStatus');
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
    $('#soundBtn').textContent = soundEnabled ? '🔊' : '🔇';
    $$('.open-lock').forEach(el => el.innerHTML = lockSvg(true));
    renderAccessState();
    renderCampaign(); renderArena(); renderDuel(); renderProfile();
    updateScreenCaption();
    if(battle) renderBattle();
  }

  function setLang(next){
    lang = next;
    localStorage.setItem(STORAGE.lang, lang);
    applyLanguage();
  }

  function screenTitle(name){
    const map = { menu:'', campaign:tr('campaign'), arena:tr('arena'), duel:tr('duel'), profile:tr('profile'), realtime:tl('COMBAT'), select:tl('SÉLECTION'), battle:battle ? tr(`mode${capitalize(battle.mode)}`) : '' };
    return map[name] || '';
  }

  function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1); }

  function showScreen(name, push=true){
    if(name === currentScreen) return;
    if(push && currentScreen !== 'battle') screenStack.push(currentScreen);
    $$('.screen').forEach(s => s.classList.toggle('active', s.dataset.screen === name));
    currentScreen = name;
    // Seul le combat fige la page. En paysage, tout figer empêchait de
    // dérouler les menus, qui ne tiennent pas dans la hauteur disponible.
    document.body.classList.toggle('fighting', name === 'realtime');
    $('#backBtn').classList.toggle('hidden', name === 'menu' || name === 'battle' || name === 'realtime');
    updateScreenCaption();
    window.scrollTo({top:0,behavior:'instant'});
  }

  function updateScreenCaption(){ $('#screenCaption').textContent = screenTitle(currentScreen); }

  function goBack(){
    const previous = screenStack.pop() || 'menu';
    showScreen(previous,false);
  }

  function openMode(mode){
    if(mode !== 'training' && !isHolder){ showHolderModal(); return; }
    if(mode === 'training') startBattle({mode:'training',player:'francis',enemy:'valet',difficulty:.82});
    if(mode === 'campaign'){ renderCampaign(); showScreen('campaign'); }
    if(mode === 'arena'){ renderArena(); showScreen('arena'); }
    if(mode === 'duel'){ renderDuel(); showScreen('duel'); }
  }

  function showHolderModal(){
    showModal(`
      <img class="result-rooster" src="assets/francis-sad.webp" alt="Francis triste">
      <h2>🔒 ${tr('holderOnlyTitle')}</h2>
      <p>${tr('holderOnlyText')}</p>
      <div class="modal-actions">
        <button class="modal-btn orange" data-modal-action="wallet">${tr('connectWallet')}</button>
        <button class="modal-btn purple" data-modal-action="close">${tr('close')}</button>
      </div>`);
  }

  function goWallet(){ window.location.href = WALLET_PAGE; }

  function renderCampaign(){
    const root = $('#campaignMap');
    if(!root) return;
    const stages = [
      {id:1,enemy:'valet',desc:'opponentValet',difficulty:.9},
      {id:2,enemy:'reine',desc:'opponentReine',difficulty:1.05},
      {id:3,enemy:'roi',desc:'opponentRoi',difficulty:1.18}
    ];
    root.innerHTML = stages.map(stage => {
      const completed = profile.campaign >= stage.id;
      const available = profile.campaign >= stage.id - 1;
      return `<button class="campaign-node ${completed?'completed':''} ${available?'':'locked'}" type="button" data-stage="${stage.id}" ${available?'':'disabled'}>
        <img src="${CHARACTERS[stage.enemy].image}" alt="${characterName(stage.enemy)}">
        <span><h3>${stage.id}. ${characterName(stage.enemy)}</h3><p>${tr(stage.desc)}</p></span>
        <span class="node-state">${completed?'✅':available?'🥊':'🔒'}<small>${completed?tr('stageComplete'):available?tr('stageFight'):''}</small></span>
      </button>`;
    }).join('');
    $$('[data-stage]',root).forEach(btn => btn.addEventListener('click',() => {
      const stage = Number(btn.dataset.stage);
      if(profile.campaign < stage - 1){ toast(tr('stageLocked')); return; }
      const config = stages.find(s => s.id === stage);
      startBattle({mode:'campaign',player:'francis',enemy:config.enemy,difficulty:config.difficulty,stage});
    }));
  }

  function fighterCard(id, selected, locked, compact=false){
    return `<button class="fighter-option ${selected?'selected':''} ${locked?'locked':''}" data-fighter="${id}" type="button" ${locked?'disabled':''}>
      ${locked?'<span class="tiny-lock">🔒</span>':''}
      <img src="${CHARACTERS[id].image}" alt="${characterName(id)}">
      <b>${characterName(id)}</b>
      <small>${tr('passives')[id]}</small>
    </button>`;
  }

  function renderArena(){
    const unlocked = unlockedFighters();
    if(!selectedArenaFighter || !unlocked.includes(selectedArenaFighter)) selectedArenaFighter = unlocked[0];
    $('#ratingValue').textContent = profile.rating;
    $('#leagueValue').textContent = leagueName(profile.rating);
    $('#streakValue').textContent = profile.streak;
    const root = $('#arenaRoster');
    root.innerHTML = Object.keys(CHARACTERS).map(id => fighterCard(id,selectedArenaFighter===id,!unlocked.includes(id))).join('');
    $$('.fighter-option',root).forEach(btn => btn.addEventListener('click',() => {
      if(btn.disabled){toast(tr('lockedFighter'));return;}
      selectedArenaFighter = btn.dataset.fighter; renderArena();
    }));
    $('#arenaFightBtn').disabled = !selectedArenaFighter;
  }

  function renderDuel(){
    [1,2].forEach(player => {
      const root = $(`#duelRoster${player}`);
      const unlocked = unlockedFighters();
      root.innerHTML = Object.keys(CHARACTERS).map(id => fighterCard(id,duelSelections[player]===id,!unlocked.includes(id),true)).join('');
      $$('.fighter-option',root).forEach(btn => btn.addEventListener('click',() => {
        if(btn.disabled){toast(tr('lockedFighter'));return;}
        duelSelections[player] = btn.dataset.fighter; renderDuel();
      }));
    });
    $('#duelStartBtn').disabled = !(duelSelections[1] && duelSelections[2]);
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
    $('#statRating').textContent = profile.rating;
    $('#statFeathers').textContent = profile.feathers;
    const achRoot = $('#achievementGrid');
    achRoot.innerHTML = Object.entries(ACHIEVEMENTS).map(([id,a]) => {
      const unlocked = !!profile.achievements[id];
      const copy = a[lang];
      return `<div class="achievement ${unlocked?'':'locked'}"><span class="ach-ico">${unlocked?a.icon:'🔒'}</span><span><b>${copy[0]}</b><small>${copy[1]}</small></span></div>`;
    }).join('');
    $('#rulesList').innerHTML = tr('rules').map(r => `<div class="rule-row"><span>${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div></div>`).join('');
  }

  function leagueName(rating){
    const idx = rating < 1100 ? 0 : rating < 1250 ? 1 : rating < 1450 ? 2 : rating < 1700 ? 3 : 4;
    return tr('leagues')[idx];
  }

  function makeFighter(id, side, difficulty=1){
    const c = CHARACTERS[id];
    const hpScale = side === 'enemy' ? difficulty : 1;
    const maxHp = Math.round(c.hp * hpScale);
    return {
      id, side, name:characterName(id), image:c.image,
      maxHp, hp:maxHp, power:c.power*(side==='enemy'?difficulty:1), defense:c.defense*(side==='enemy'?Math.sqrt(difficulty):1), speed:c.speed,
      energy:0, special:0, buff:0, firstDodge:true, lastActions:[], guardBreaks:0
    };
  }

  function startBattle(config){
    const difficulty = config.difficulty || 1;
    battle = {
      mode:config.mode, stage:config.stage || null, difficulty,
      player:makeFighter(config.player,'player',1),
      enemy:makeFighter(config.enemy,'enemy',difficulty),
      round:1, maxRounds:15, busy:false, over:false,
      chooser:config.mode === 'duel' ? 1 : null,
      pendingActions:{}, logs:[], selectedAction:null
    };
    profile.lastMode = config.mode;
    saveProfile();
    applyFighterSprite('player', battle.player.id);
    applyFighterSprite('enemy', battle.enemy.id);
    showScreen('battle',false);
    $('#backBtn').classList.add('hidden');
    renderBattle();
    addLog(lang==='fr'?'Le combat commence !':'The fight begins!');
    playSound('start'); haptic('medium');
    announce(tr('fightGo'),'fight');
    if(config.mode === 'duel') showPass(1,true);
  }

  function renderBattle(){
    if(!battle) return;
    const p = battle.player, e = battle.enemy;
    $('#battleModeBadge').textContent = tr(`mode${capitalize(battle.mode)}`);
    $('#roundValue').textContent = battle.round;
    $('#playerName').textContent = p.name;
    $('#enemyName').textContent = e.name;
    $('#playerPassive').textContent = tr('passives')[p.id];
    $('#enemyPassive').textContent = tr('passives')[e.id];
    applyFighterSprite('player', p.id); applyFighterSprite('enemy', e.id);
    renderBar('player',p); renderBar('enemy',e);
    renderActionGrid();
    updateScreenCaption();
  }

  function applyFighterSprite(side, charId){
    const rig = CHARACTER_RIG[charId];
    const rigEl = $(`#${side}Rig`), base = $(`#${side}Img`), head = $(`#${side}Head`), tail = $(`#${side}Tail`);
    if(!base) return;
    if(rig){
      base.src = rig.body; head.src = rig.head; tail.src = rig.tail;
      rigEl?.classList.add('rigged');
    }else{
      base.src = CHARACTERS[charId].image; head.src = ''; tail.src = '';
      rigEl?.classList.remove('rigged');
    }
  }

  function renderBar(prefix,f){
    const hpPct = clamp(f.hp/f.maxHp*100,0,100);
    $(`#${prefix}HpFill`).style.width = `${hpPct}%`;
    const ghost = $(`#${prefix}HpGhost`);
    if(ghost) ghost.style.width = `${hpPct}%`;
    $(`#${prefix}EnergyFill`).style.width = `${f.energy}%`;
    $(`#${prefix}SpecialFill`).style.width = `${f.special}%`;
    $(`#${prefix}HpText`).textContent = `${Math.max(0,f.hp)}/${f.maxHp}`;
    $(`#${prefix}EnergyText`).textContent = `${f.energy}⚡`;
    $(`#${prefix}SpecialText`).textContent = `${f.special}%`;
    $(`#${prefix}Side`)?.classList.toggle('low-hp', f.hp > 0 && hpPct < 30);
  }

  function currentActor(){
    if(!battle) return null;
    if(battle.mode !== 'duel') return battle.player;
    return battle.chooser === 1 ? battle.player : battle.enemy;
  }

  const PAD_SHORT = { peck:'BEC', wing:'AILE', feint:'PATTE', crow:'COCORICO', guard:'GARDE', dodge:'RETOURNÉ', special:'ŒUF EXPLOSIF' };

  function padButton(id, extraClass){
    const action = ACTIONS[id];
    const actor = currentActor();
    const premiumLocked = action.premium && !isHolder;
    const freeDodge = actor.id==='valet' && id==='dodge' && actor.firstDodge;
    const insufficient = id === 'special' ? actor.special < 100 : (actor.energy < action.cost && !freeDodge);
    const disabled = battle.busy || battle.over || insufficient;
    const copy = tr('actions')[id];
    const cost = id === 'special' ? '100%' : (action.cost && !freeDodge ? `${action.cost}⚡` : '');
    const ready = id === 'special' && actor.special >= 100 ? 'ready' : '';
    return `<button class="pad-btn ${extraClass} ${premiumLocked?'locked':''} ${ready}" type="button" data-action="${id}" ${disabled?'disabled':''} aria-label="${copy[0]}" title="${copy[0]} — ${copy[1]}">
      <span class="pad-ico">${premiumLocked?'🔒':action.icon}</span>
      <span class="pad-name">${id==='special'?copy[0]:PAD_SHORT[id]}</span>
      ${cost?`<span class="pad-cost">${cost}</span>`:''}
    </button>`;
  }

  function renderActionGrid(){
    if(!battle) return;
    const root = $('#actionGrid');
    if(battle.mode === 'duel'){
      $('#turnPrompt').textContent = `${tr('player')} ${battle.chooser} — ${tr('chooseAction')}`;
    }else $('#turnPrompt').textContent = tr('chooseAction');
    root.innerHTML = `
      <div class="gamepad">
        <div class="pad-cluster">
          <div class="dpad">
            <span class="dpad-arrow dpad-up" aria-hidden="true">▲</span>
            ${padButton('dodge','dpad-act dpad-left')}
            <span class="dpad-hub" aria-hidden="true"></span>
            <span class="dpad-arrow dpad-right" aria-hidden="true">▶</span>
            ${padButton('guard','dpad-act dpad-down')}
          </div>
          <span class="pad-label">${tr('padDefense')}</span>
        </div>
        <div class="pad-cluster">
          <div class="face">
            ${padButton('crow','face-btn face-top')}
            ${padButton('peck','face-btn face-left')}
            ${padButton('wing','face-btn face-right')}
            ${padButton('feint','face-btn face-bottom')}
          </div>
          <span class="pad-label">${tr('padAttack')}</span>
        </div>
      </div>
      ${padButton('special','special-btn')}
    `;
    $$('[data-action]',root).forEach(btn => btn.addEventListener('click',() => { haptic('light'); chooseAction(btn.dataset.action); }));
  }

  function chooseAction(actionId){
    if(!battle || battle.busy || battle.over) return;
    const action = ACTIONS[actionId];
    const actor = currentActor();
    if(action.premium && !isHolder){ toast(tr('actionLocked')); haptic('error'); return; }
    if(actionId === 'special' && actor.special < 100){ toast(tr('specialNotReady')); return; }
    const effectiveCost = actor.id==='valet'&&actionId==='dodge'&&actor.firstDodge ? 0 : action.cost;
    if(actionId !== 'special' && actor.energy < effectiveCost){ toast(tr('notEnoughEnergy')); return; }
    if(battle.mode === 'duel'){
      battle.pendingActions[battle.chooser] = actionId;
      if(battle.chooser === 1){ battle.chooser = 2; showPass(2,false); }
      else{
        battle.busy = true;
        resolveTurn(battle.pendingActions[1],battle.pendingActions[2]);
      }
    }else{
      battle.busy = true;
      const aiAction = chooseAiAction(battle.enemy,battle.player,battle.difficulty);
      resolveTurn(actionId,aiAction);
    }
  }

  function chooseAiAction(ai, opponent, difficulty){
    const available = Object.values(ACTIONS).filter(a => {
      if(a.id === 'special') return ai.special >= 100;
      const cost = ai.id==='valet'&&a.id==='dodge'&&ai.firstDodge ? 0 : a.cost;
      return ai.energy >= cost;
    });
    if(ai.special >= 100 && Math.random() < .78) return 'special';
    const last = opponent.lastActions.at(-1);
    const low = ai.hp/ai.maxHp < .32;
    const weights = {};
    available.forEach(a => weights[a.id] = 1);
    weights.peck = 3.4;
    weights.guard = low ? 3.6 : 1.5;
    weights.crow = ai.energy < 30 ? 2.5 : .8;
    weights.wing = ai.energy >= 25 ? 2.2 : 0;
    weights.dodge = low ? 2.8 : 1.2;
    weights.feint = last === 'guard' ? 4.5 : 1.2;
    if(ai.id === 'valet') weights.dodge *= 1.7;
    if(ai.id === 'reine') { weights.guard *= 1.5; weights.feint *= 1.7; }
    if(ai.id === 'roi') { weights.guard *= 1.8; weights.wing *= 1.5; }
    if(difficulty > 1.1 && last === 'crow') weights.wing *= 1.8;
    if(opponent.lastActions.slice(-2).every(x => x === 'guard')) weights.feint *= 2.2;
    return weightedChoice(available.map(a => a.id),weights);
  }

  function weightedChoice(items,weights){
    const total = items.reduce((s,id)=>s+Math.max(0,weights[id]||0),0);
    let r = Math.random()*total;
    for(const id of items){ r -= Math.max(0,weights[id]||0); if(r<=0) return id; }
    return items[0] || 'peck';
  }

  async function resolveTurn(playerActionId,enemyActionId){
    const p = battle.player, e = battle.enemy;
    const pAction = ACTIONS[playerActionId], eAction = ACTIONS[enemyActionId];
    spendCost(p,pAction); spendCost(e,eAction);
    p.lastActions.push(playerActionId); e.lastActions.push(enemyActionId);
    p.lastActions = p.lastActions.slice(-4); e.lastActions = e.lastActions.slice(-4);
    profile.actionCounts[playerActionId] = (profile.actionCounts[playerActionId]||0)+1;

    animateAction('player',pAction); animateAction('enemy',eAction);
    addLog(`${pAction.icon} ${p.name}: ${tr('actions')[playerActionId][0]}`);
    addLog(`${eAction.icon} ${e.name}: ${tr('actions')[enemyActionId][0]}`);
    playSound(playerActionId==='special'||enemyActionId==='special'?'special':'move');
    await wait(440);

    applySupport(p,pAction);
    applySupport(e,eAction);
    const toEnemy = calculateAttack(p,e,pAction,eAction);
    const toPlayer = calculateAttack(e,p,eAction,pAction);

    if(toEnemy.guardBreak){ p.guardBreaks++; profile.achievements.tactician = true; }
    if(toPlayer.guardBreak){ e.guardBreaks++; }

    e.hp = clamp(e.hp - toEnemy.damage,0,e.maxHp);
    p.hp = clamp(p.hp - toPlayer.damage,0,p.maxHp);
    if(toEnemy.damage){ e.special = clamp(e.special + Math.round(toEnemy.damage*.75),0,100); effect('enemy',`-${toEnemy.damage}`); animateHit('enemy'); }
    else if(toEnemy.missed) effect('enemy',lang==='fr'?'RATÉ !':'MISS!');
    else if(toEnemy.blocked) effect('enemy',lang==='fr'?'BLOQUÉ':'BLOCKED');
    if(toPlayer.damage){ p.special = clamp(p.special + Math.round(toPlayer.damage*.75),0,100); effect('player',`-${toPlayer.damage}`); animateHit('player'); }
    else if(toPlayer.missed) effect('player',lang==='fr'?'RATÉ !':'MISS!');
    else if(toPlayer.blocked) effect('player',lang==='fr'?'BLOQUÉ':'BLOCKED');

    if(toEnemy.text) addLog(toEnemy.text);
    if(toPlayer.text) addLog(toPlayer.text);
    renderBattle();
    if(toEnemy.damage || toPlayer.damage){
      playSound('hit'); haptic('heavy');
      const topDamage = Math.max(toEnemy.damage||0, toPlayer.damage||0);
      const usedSpecial = playerActionId === 'special' || enemyActionId === 'special';
      shakeStage(usedSpecial || topDamage >= 22 ? 1.6 : 1);
    }
    await wait(560);

    const finished = p.hp <= 0 || e.hp <= 0 || battle.round >= battle.maxRounds;
    if(finished){
      if(p.hp <= 0 || e.hp <= 0){ announce(tr('koBanner'),'ko'); shakeStage(1.6); await wait(820); }
      finishBattle(); return;
    }
    battle.round++;
    battle.pendingActions = {};
    battle.busy = false;
    if(battle.mode === 'duel'){
      battle.chooser = 1;
      showPass(1,false);
    }
    renderBattle();
  }

  function spendCost(f,action){
    if(action.id === 'special'){ f.special = 0; return; }
    let cost = action.cost;
    if(f.id === 'valet' && action.id === 'dodge' && f.firstDodge){ cost = 0; f.firstDodge = false; }
    f.energy = clamp(f.energy-cost,0,100);
  }

  function applySupport(f,action){
    if(action.id === 'guard'){
      f.energy = clamp(f.energy + (f.id === 'reine' ? 20 : 12),0,100);
      f.special = clamp(f.special + 8,0,100);
    }
    if(action.id === 'crow'){
      f.energy = clamp(f.energy+32,0,100);
      f.special = clamp(f.special+18,0,100);
      f.buff = Math.max(f.buff,1);
    }
    if(action.id === 'dodge') f.special = clamp(f.special+8,0,100);
  }

  function calculateAttack(attacker,defender,action,defenderAction){
    if(action.kind !== 'attack') return {damage:0,blocked:false,missed:false,text:''};
    let accuracy = action.accuracy;
    let dodgeChance = 0;
    if(defenderAction.id === 'dodge'){
      dodgeChance = .62 + (defender.speed-attacker.speed)*.12;
      if(action.id === 'feint') dodgeChance = .16;
      if(action.id === 'special') dodgeChance *= .64;
      dodgeChance = clamp(dodgeChance,.08,.82);
      if(Math.random() < dodgeChance){
        defender.energy = clamp(defender.energy+5,0,100);
        return {damage:0,missed:true,blocked:false,text:`💨 ${defender.name} ${lang==='fr'?'esquive !':'dodges!'}`};
      }
    }
    if(Math.random() > accuracy){ return {damage:0,missed:true,blocked:false,text:`💨 ${attacker.name} ${lang==='fr'?'rate son coup.':'misses.'}`}; }
    let base = randomInt(action.min,action.max);
    let power = attacker.power;
    if(attacker.id === 'francis' && attacker.hp/attacker.maxHp < .35) power *= 1.15;
    if(attacker.buff){ power *= 1.2; attacker.buff = 0; }
    let multiplier = power / defender.defense;
    let guardBreak = false, blocked = false;
    if(defenderAction.id === 'guard'){
      blocked = true;
      if(action.id === 'feint'){
        multiplier *= 2.05; guardBreak = true; blocked = false;
        defender.energy = clamp(defender.energy-10,0,100);
      }else if(action.id === 'special') multiplier *= defender.id === 'roi' ? .48 : .65;
      else multiplier *= defender.id === 'roi' ? .2 : .3;
    }
    if(defenderAction.id === 'crow') multiplier *= 1.2;
    let crit = Math.random() < (.06 + Math.max(0,attacker.speed-defender.speed)*.08);
    if(crit) multiplier *= 1.45;
    const damage = Math.max(1,Math.round(base*multiplier));
    if(action.id === 'peck'){ attacker.energy=clamp(attacker.energy+13,0,100); attacker.special=clamp(attacker.special+12,0,100); }
    if(action.id === 'wing') attacker.special=clamp(attacker.special+16,0,100);
    if(action.id === 'feint') attacker.special=clamp(attacker.special+13,0,100);
    const extras = [guardBreak ? (lang==='fr'?'GARDE BRISÉE !':'GUARD BROKEN!') : '', crit ? L('CRITIQUE !','CRITICAL!') : ''].filter(Boolean).join(' ');
    return {damage,missed:false,blocked,guardBreak,crit,text:extras?`💥 ${extras}`:''};
  }

  const ACTION_ANIM = { guard:'guarding', dodge:'dodging', crow:'crowing', peck:'pecking', wing:'winging', feint:'feinting', special:'special-attack' };
  const ANIM_DURATION = { 'special-attack':960, winging:650, crowing:760, dodging:560, guarding:560 };

  function animateAction(side,action){
    const el = $(`#${side}Side`);
    if(!el) return;
    const cls = ACTION_ANIM[action.id] || 'attacking';
    ['attacking','guarding','dodging','crowing','pecking','winging','feinting','special-attack']
      .forEach(c => el.classList.remove(c));
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(()=>el.classList.remove(cls), ANIM_DURATION[cls] || 470);
    if(action.kind === 'attack' && action.id !== 'special') dust(side);
    if(action.id === 'wing') feathers(side, 7);
    if(action.id === 'special') launchEgg(side);
  }
  function animateHit(side){ const el=$(`#${side}Side`);if(!el)return;el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),620);spark(side);feathers(side,4); }

  function feathers(side, count=6){
    const wrap = $(`#${side}Side .fighter-wrap`); if(!wrap) return;
    for(let i=0;i<count;i++){
      const f = document.createElement('span'); f.className = 'feather'; f.textContent = '🪶';
      f.style.setProperty('--fx', `${-55+Math.random()*110}px`);
      f.style.setProperty('--fr', `${-200+Math.random()*400}deg`);
      f.style.animationDelay = `${Math.random()*.12}s`;
      wrap.appendChild(f); setTimeout(()=>f.remove(),1000);
    }
  }
  // "Ponte" un œuf-bombe qui traverse la scène puis explose sur l'adversaire.
  function launchEgg(fromSide){
    const stage = $('#arenaStage'); if(!stage) return;
    const targetSide = fromSide === 'player' ? 'enemy' : 'player';
    const egg = document.createElement('div');
    egg.className = `egg-projectile ${fromSide === 'player' ? 'from-player' : 'from-enemy'}`;
    egg.textContent = '🥚';
    stage.appendChild(egg);
    playSound('special');
    setTimeout(()=>{ egg.remove(); eggExplode(targetSide); }, 500);
  }
  function eggExplode(side){
    const wrap = $(`#${side}Side .fighter-wrap`); if(!wrap) return;
    const boom = document.createElement('div'); boom.className = 'egg-explosion'; boom.textContent = '💥';
    wrap.appendChild(boom); setTimeout(()=>boom.remove(),620);
    for(let i=0;i<8;i++){
      const y = document.createElement('span'); y.className = 'yolk';
      y.style.setProperty('--a', `${i*45 + Math.random()*20}deg`);
      wrap.appendChild(y); setTimeout(()=>y.remove(),640);
    }
    feathers(side, 6); shakeStage(1.7);
  }
  function effect(side,text){ const el=$(`#${side}Effect`);el.textContent=text;el.classList.remove('show');void el.offsetWidth;el.classList.add('show'); }

  function shakeStage(power=1){
    const stage = $('#arenaStage'); if(!stage) return;
    const cls = power >= 1.5 ? 'shake-hard' : 'shake';
    stage.classList.remove('shake','shake-hard'); void stage.offsetWidth; stage.classList.add(cls);
    setTimeout(()=>stage.classList.remove(cls), power >= 1.5 ? 540 : 380);
  }
  function spark(side){
    const wrap = $(`#${side}Side .fighter-wrap`); if(!wrap) return;
    const s = document.createElement('span'); s.className = 'impact-spark';
    wrap.appendChild(s); setTimeout(()=>s.remove(),460);
  }
  function dust(side){
    const wrap = $(`#${side}Side .fighter-wrap`); if(!wrap) return;
    const d = document.createElement('span'); d.className = 'dust-puff';
    wrap.appendChild(d); setTimeout(()=>d.remove(),520);
  }
  function announce(text,tone){
    const el = $('#battleAnnounce'); if(!el) return;
    el.textContent = text; el.className = `battle-announce ${tone||''}`;
    void el.offsetWidth; el.classList.add('show');
    setTimeout(()=>el.classList.remove('show'),1100);
  }

  function addLog(text){
    if(!battle) return;
    battle.logs.push(text); battle.logs = battle.logs.slice(-4);
    $('#battleLog').innerHTML = battle.logs.map(x=>`<div class="log-line">${escapeHtml(x)}</div>`).join('');
  }

  function finishBattle(forfeit=false){
    if(!battle || battle.over) return;
    battle.over = true; battle.busy = true;
    let outcome = 'draw';
    if(forfeit) outcome = 'lose';
    else if(battle.player.hp > battle.enemy.hp) outcome = 'win';
    else if(battle.player.hp < battle.enemy.hp) outcome = 'lose';
    else if(battle.player.hp <= 0 && battle.enemy.hp > 0) outcome = 'lose';
    else if(battle.enemy.hp <= 0 && battle.player.hp > 0) outcome = 'win';

    const rewards = applyMatchRewards(outcome,forfeit);
    const resultImage = outcome === 'win' ? (battle.player.id==='francis'?'assets/francis-happy.webp':battle.player.image) : outcome === 'lose' ? 'assets/francis-sad.webp' : battle.player.image;
    const title = outcome === 'win' ? tr('victory') : outcome === 'lose' ? tr('defeat') : tr('draw');
    const text = outcome === 'win' ? tr('victoryText') : outcome === 'lose' ? tr('defeatText') : tr('drawText');
    if(outcome === 'win'){ confetti(); playSound('win'); haptic('success'); }
    else if(outcome === 'lose'){ playSound('lose'); haptic('error'); }

    const unlock = rewards.unlockedFighter ? `<p><b>🎉 ${tr('newFighter')} : ${characterName(rewards.unlockedFighter)}</b></p>` : '';
    showModal(`
      <img class="result-rooster" src="${resultImage}" alt="${title}">
      <h2>${title}</h2>
      <p>${text}</p>
      ${battle.player.id!=='francis'&&outcome==='win'?'<div style="font-size:38px">😄</div>':''}
      ${unlock}
      ${battle.mode!=='duel'?`<div class="reward-line"><span class="reward-chip">+${rewards.xp} ${tr('xp')}</span><span class="reward-chip">🪶 +${rewards.feathers}</span>${rewards.rating?`<span class="reward-chip">🏆 ${rewards.rating>0?'+':''}${rewards.rating}</span>`:''}</div>`:''}
      <div class="modal-actions">
        <button class="modal-btn green" data-modal-action="replay">${tr('replay')}</button>
        ${outcome==='win'?`<button class="modal-btn orange" data-modal-action="share">${tr('share')}</button>`:''}
        <button class="modal-btn purple" data-modal-action="menu">${tr('menu')}</button>
      </div>`);
  }

  function applyMatchRewards(outcome,forfeit){
    if(battle.mode === 'duel') return {xp:0,feathers:0,rating:0};
    profile.fights++;
    let xp=0,feathers=0,rating=0,unlockedFighter=null;
    if(outcome === 'win'){
      profile.wins++; profile.streak++; profile.bestStreak=Math.max(profile.bestStreak,profile.streak);
      const multipliers = {training:1,campaign:1.8,arena:1.45};
      xp = Math.round(25*(multipliers[battle.mode]||1));
      feathers = Math.round(10*(multipliers[battle.mode]||1));
      if(battle.mode === 'campaign' && battle.stage && battle.stage > profile.campaign){
        profile.campaign = battle.stage;
        unlockedFighter = ['','valet','reine','roi'][battle.stage];
      }
      if(battle.mode === 'arena'){
        rating = Math.round(18 + Math.max(0,battle.difficulty-1)*10);
        profile.rating = clamp(profile.rating+rating,700,2400);
      }
    }else if(outcome === 'lose'){
      profile.losses++; profile.streak=0; xp=forfeit?2:10; feathers=forfeit?0:3;
      if(battle.mode === 'arena'){
        rating = -Math.round(12 + Math.max(0,1.05-battle.difficulty)*8);
        profile.rating = clamp(profile.rating+rating,700,2400);
      }
    }else{
      profile.draws++; profile.streak=0; xp=12; feathers=4;
    }
    profile.xp += xp; profile.feathers += feathers;
    if(profile.wins>=1) profile.achievements.firstWin=true;
    if(profile.bestStreak>=3) profile.achievements.streak3=true;
    if(outcome==='win' && battle.player.hp===battle.player.maxHp) profile.achievements.perfect=true;
    if(profile.campaign>=3) profile.achievements.royal=true;
    if(profile.fights>=10) profile.achievements.veteran=true;
    saveProfile(); renderProfile(); renderCampaign(); renderArena(); renderDuel();
    return {xp,feathers,rating,unlockedFighter};
  }

  function replayBattle(){
    if(!battle) return;
    const config = {mode:battle.mode,player:battle.player.id,enemy:battle.enemy.id,difficulty:battle.difficulty,stage:battle.stage};
    closeModal(); startBattle(config);
  }

  function quitBattle(){
    if(!battle || battle.over){ goMenu(); return; }
    showModal(`<img class="result-rooster" src="assets/francis-sad.webp" alt="">
      <h2>${tr('abandonConfirm')}</h2>
      <div class="modal-actions"><button class="modal-btn orange" data-modal-action="forfeit">${tr('yesAbandon')}</button><button class="modal-btn purple" data-modal-action="close">${tr('cancel')}</button></div>`);
  }

  function goMenu(){
    closeModal(); closePass(); battle=null; screenStack=[]; showScreen('menu',false); $('#backBtn').classList.add('hidden');
  }

  function showPass(player,initial){
    if(!battle || battle.mode !== 'duel') return;
    $('#passTitle').textContent = tr('passPhone');
    $('#passText').textContent = player===2?tr('passToP2'):tr('passToP1');
    $('#passReadyBtn').textContent = tr('ready');
    $('#passOverlay').classList.add('show'); $('#passOverlay').setAttribute('aria-hidden','false');
    battle.chooser = player;
    battle.busy = true;
  }

  function closePass(){ $('#passOverlay').classList.remove('show'); $('#passOverlay').setAttribute('aria-hidden','true'); }

  function readyAfterPass(){
    closePass();
    if(!battle) return;
    battle.busy = false;
    renderBattle();
  }

  function showModal(html){
    $('#modalContent').innerHTML = html;
    $('#modalOverlay').classList.add('show'); $('#modalOverlay').setAttribute('aria-hidden','false');
  }
  function closeModal(){ $('#modalOverlay').classList.remove('show'); $('#modalOverlay').setAttribute('aria-hidden','true'); }

  function handleModalAction(action){
    if(action==='close') closeModal();
    if(action==='wallet') goWallet();
    if(action==='replay') replayBattle();
    if(action==='menu') goMenu();
    if(action==='share') shareResult();
    if(action==='forfeit'){ closeModal(); finishBattle(true); }
    if(action==='rtRetry'){ closeModal(); startFight(); }
    if(action==='streetRetry'){ closeModal(); startStreet(); }
    if(action==='rtSelect'){ rtToSelect(); }
    if(action==='rtForfeit'){ rtForfeit(); }
    if(action==='rtMenu'){ rtQuit(); }
  }

  // ══════════════ ARÈNE TEMPS RÉEL (moteur ChickenArena) ══════════════
  // Échelle d'évolution : le coq absorbe l'adversaire vaincu et « évolue »
  // en Valet, puis Reine, puis Roi, face à des adversaires plus coriaces.
  // Toute l'échelle tourne au format MUGEN : le coq et ses évolutions comme
  // le boss Ikemen GO passent par le même pipeline (.def/.sff/.air/.cns).
  // Le joueur incarne Coq Fu Man : corps pixel art, tête de coq, cohérent
  // avec les personnages Ikemen GO qu'il affronte. Il monte en puissance à
  // chaque palier (le grade est purement statistique, comme les évolutions).
  // ══════════════ MODES DE COMBAT (moteur ChickenArena) ══════════════
  // Trois modes partagent le même écran et les mêmes commandes :
  //   • entraînement libre  : Kung Fu Man seul, pour apprendre
  //   • combat              : campagne de 5 adversaires, décors variés
  //   • combat de coq       : les coqs entre eux, IA à personnage aléatoire
  // Les adversaires du mode Combat sont des variantes de palette du même
  // personnage : c'est la méthode MUGEN pour obtenir un roster visuellement
  // distinct à partir d'une seule banque de sprites.

  // `edefMul` est le vrai levier de difficulté. Les dégâts d'un coup sont
  // proportionnels aux PV max de la cible : gonfler `ehpMul` allonge la jauge
  // ET les dégâts encaissés, donc ne change rien au nombre de coups à placer.
  // C'est la défense qui décide de la résistance réelle de l'adversaire.
  const DIFFS = {
    easy:   { label:'FACILE', ai:.18, ehpMul:.80, epowMul:.70, edefMul:.75, xpMul:1 },
    medium: { label:'MOYEN',  ai:.50, ehpMul:1.0, epowMul:1.05, edefMul:1.25, xpMul:2 },
    hard:   { label:'DUR',    ai:.88, ehpMul:1.25, epowMul:1.28, edefMul:1.8, xpMul:4 }
  };

  // Décors : ambiances de scène passées au moteur.
  const DECORS = {
    // 'indoor' : aucune météo (dojo, salle du trône, arène couverte).
    dojo:    { sky:'#3a2568', sky2:'#4a2f7a', ground:'#7a4a22', ground2:'#3d2712', weather:'clear', indoor:true },
    sunset:  { sky:'#7c2d12', sky2:'#b45309', ground:'#78350f', ground2:'#431407', weather:'sun' },
    ice:     { sky:'#0c4a6e', sky2:'#0369a1', ground:'#94a3b8', ground2:'#334155', weather:'cloudy' },
    forest:  { sky:'#14532d', sky2:'#166534', ground:'#4d7c0f', ground2:'#1a2e05', weather:'rain' },
    throne:  { sky:'#4c1d95', sky2:'#7c3aed', ground:'#78350f', ground2:'#3b0764', weather:'clear', indoor:true },
    arena:   { sky:'#1e1b4b', sky2:'#312e81', ground:'#92400e', ground2:'#451a03', weather:'clear', indoor:true },
    storm:   { sky:'#0f172a', sky2:'#1e293b', ground:'#3f3f46', ground2:'#18181b', weather:'storm' },
    desert:  { sky:'#b45309', sky2:'#fbbf24', ground:'#d97706', ground2:'#78350f', weather:'sun' },
    night:   { sky:'#020617', sky2:'#1e1b4b', ground:'#312e81', ground2:'#0f172a', weather:'cloudy' },
    volcano: { sky:'#450a0a', sky2:'#b91c1c', ground:'#7f1d1d', ground2:'#1c0505', weather:'storm' },
    swamp:   { sky:'#1a2e05', sky2:'#3f6212', ground:'#365314', ground2:'#0f1a02', weather:'rain' },
    city:    { sky:'#0b1120', sky2:'#1e293b', ground:'#334155', ground2:'#0f172a', weather:'rain', city:true }
  };

  // Roster du mode Combat : palettes différentes du même personnage.
  const FIGHT_ROSTER = [
    { id:'kfm',  pal:0,  name:'Kung Fu Man',   desc:'Le maître du dojo',       decor:'dojo',    hp:180, pow:0.95, xp:0,    holder:false },
    { id:'kfm',  pal:3,  name:'Le Spadassin',  desc:'Rapide et imprévisible',  decor:'sunset',  hp:200, pow:1.05, xp:300,  holder:true, starter:true, skin:'black' },
    { id:'kfm',  pal:6,  name:'Le Givré',      desc:'Encaisse et contre',      decor:'ice',     hp:230, pow:1.10, xp:800,  holder:true, skin:'asian' },
    { id:'kfm',  pal:9,  name:'L’Ombre',       desc:'Frappe sans prévenir',    decor:'night',   hp:250, pow:1.20, xp:1500, holder:true },
    { id:'kfm',  pal:12, name:'Le Brasier',    desc:'Coups incendiaires',      decor:'volcano', hp:255, pow:1.24, xp:2200, holder:true },
    { id:'kfm',  pal:4,  name:'Le Marécageux', desc:'Lent mais increvable',    decor:'swamp',   hp:275, pow:1.15, xp:2800, holder:true },
    { id:'kfm',  pal:7,  name:'Le Nomade',     desc:'Endurance du désert',     decor:'desert',  hp:245, pow:1.22, xp:3400, holder:true },
    { id:'kfm',  pal:10, name:'L’Orageux',     desc:'Frappe comme la foudre',  decor:'storm',   hp:260, pow:1.30, xp:4200, holder:true },
    { id:'kfm',  pal:13, name:'Le Rageux',     desc:'Souple et insaisissable', decor:'forest',  hp:250, pow:1.26, xp:5000, holder:true },
    { id:'kfm',  pal:2,  name:'Le Ninja',      desc:'Ombre des toits',         decor:'city',    hp:240, pow:1.28, xp:4600, holder:true, skin:'ninja' },
    { id:'kfm720', pal:0, name:'Le Grand Maître', desc:'Le boss ultime',       decor:'throne',  hp:290, pow:1.38, xp:6000, holder:true, skin:'ninja' }
  ];

  // Roster du mode Combat de Coq : les vrais coqs.
  const ROOSTER_ROSTER = [
    { id:'coqfu',       name:'Coq Fu Man', desc:'Ton champion',            decor:'arena',  hp:200, pow:1.00, xp:0,    holder:false },
    { id:'valetMugen',  name:'Le Valet',   desc:'Lance son épée',          decor:'sunset', hp:215, pow:1.08, xp:400,  holder:true, starter:true },
    { id:'reineMugen',  name:'La Reine',   desc:'Couronne tranchante',     decor:'ice',    hp:225, pow:1.15, xp:1000, holder:true },
    { id:'roiMugen',    name:'Le Roi',     desc:'Décret royal dévastateur', decor:'throne', hp:245, pow:1.25, xp:2000, holder:true }
  ];

  // Répliques de l'IA, pour donner du caractère aux combats.
  const TAUNTS = {
    intro: ['Tu vas plumer, gamin !', 'On va voir ce que tu as dans le gésier.',
            'Prépare-toi à finir en cocotte.', 'Le poulailler tremble déjà.'],
    hit:   ['Ça pique, hein ?', 'Encore un peu et tu es à la casserole !', 'Trop lent !'],
    win:   ['Retourne pondre.', 'Le poulailler a un nouveau maître.', 'C’était couru d’avance.'],
    lose:  ['Impossible… un coq m’a battu ?!', 'Tu as gagné… pour cette fois.']
  };
  const pick = a => a[Math.floor(Math.random()*a.length)];

  let rtBound = false, rtActive = false;
  let rtMode = 'fight';                 // 'training' | 'fight' | 'rooster'
  let rtDiff = 'medium';
  let rtOpponent = null;                // entrée de roster choisie
  let rtRosterCache = {};

  const rtRoster = () => rtMode === 'rooster' ? ROOSTER_ROSTER : FIGHT_ROSTER;

  /** Un adversaire est-il débloqué ? (XP acquise + statut holder) */
  function rtUnlocked(entry){
    if(!entry.holder) return true;
    if(!isHolder) return false;
    // Les holders reçoivent d'emblée le premier combattant premium de
    // chaque mode (Le Spadassin en Combat, Le Valet en Combat de Coq).
    if(entry.starter) return true;
    return profile.xp >= entry.xp;
  }

  // ── Écran de sélection ──
  function openSelect(mode){
    rtMode = mode;
    bindRtControls();
    $('#selectTitle').textContent =
      mode === 'rooster' ? `🐓 ${tl('COMBAT DE COQ')}` : mode === 'training' ? `🥊 ${tl('ENTRAÎNEMENT LIBRE')}` : `🏆 ${tl('COMBAT')}`;
    $('#selectIntro').textContent =
      tl(mode === 'training' ? 'Affronte Kung Fu Man et règle l’intensité.'
      : mode === 'rooster' ? 'Les coqs s’affrontent. L’IA prend un combattant au hasard.'
      : "Choisis l'intensité, puis ton adversaire.");
    renderDiff();
    renderRoster();
    showScreen('select');
  }

  function renderDiff(){
    $$('#diffRow .diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === rtDiff));
  }

  function renderXpBanner(){
    const next = rtRoster().find(e => !rtUnlocked(e) && e.xp > profile.xp);
    $('#xpBanner').innerHTML = next
      ? `🪶 <b>${profile.xp} XP</b> — ${L('encore','')} <b>${Math.max(0, next.xp - profile.xp)} XP</b> ${L('pour','to unlock')} ${tl(next.name)}`
      : `🪶 <b>${profile.xp} XP</b> — ${tl('tous les combattants accessibles sont débloqués')}`;
  }

  function renderRoster(){
    renderXpBanner();
    const root = $('#fightRoster');
    const list = rtMode === 'training' ? [FIGHT_ROSTER[0]] : rtRoster();
    root.innerHTML = list.map((e, i) => {
      const ok = rtUnlocked(e);
      const need = !isHolder ? tl('Réservé aux holders $FRANC')
                 : profile.xp < e.xp ? L(`${e.xp} XP requis`,`${e.xp} XP needed`) : '';
      return `<button class="fighter-card ${ok?'':'locked'}" type="button" data-fighter-idx="${i}" ${ok?'':'disabled'}>
        ${ok?'':`<span class="card-lock">${lockSvg(false)}</span>`}
        <canvas data-portrait="${i}" width="80" height="90"></canvas>
        <b>${tl(e.name)}</b>
        <small>${tl(e.desc)}</small>
        ${ok?'':`<span class="req">${need}</span>`}
      </button>`;
    }).join('');
    $$('[data-fighter-idx]', root).forEach(btn => btn.addEventListener('click', () => {
      const e = list[Number(btn.dataset.fighterIdx)];
      if(!rtUnlocked(e)){ toast(!isHolder ? tr('actionLocked') : L(`Il te faut ${e.xp} XP.`,`You need ${e.xp} XP.`)); return; }
      rtOpponent = e; askRotate();
    }));
    drawPortraits(list);
  }

  /** Vignettes : sprite d'attente du personnage, dans sa palette. */
  async function drawPortraits(list){
    for(let i = 0; i < list.length; i++){
      const e = list[i];
      const cv = $(`canvas[data-portrait="${i}"]`);
      if(!cv || !window.ChickenMugen) continue;
      const key = `${e.id}#${e.pal ?? 0}#${e.skin ?? 'd'}`;
      try{
        rtRosterCache[key] ||= await window.ChickenMugen.loadCharacter(
          rtDefPath(e.id), e.pal ?? undefined, e.skin);
        const spr = rtRosterCache[key].sprite(0, 0);
        if(!spr) continue;
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        const s = Math.min(cv.width / spr.canvas.width, cv.height / spr.canvas.height);
        const w = spr.canvas.width * s, h = spr.canvas.height * s;
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(spr.canvas, (cv.width - w)/2, cv.height - h, w, h);
      }catch{ /* vignette indisponible → carte sans image */ }
    }
  }
  function rtDefPath(id){
    const map = { kfm:'chars/kfm/kfm.def', kfm720:'chars/kfm720/kfm720.def',
      coqfu:'chars/coqfu/coqfu.def', francisMugen:'chars/francis/francis.def',
      valetMugen:'chars/valet/valet.def', reineMugen:'chars/reine/reine.def',
      roiMugen:'chars/roi/roi.def' };
    return map[id] || map.kfm;
  }

  // ── Invitation au mode paysage, avant chaque combat ──
  function askRotate(){
    const landscape = window.matchMedia('(orientation: landscape)').matches;
    if(landscape){ startFight(); return; }
    $('#rotateOverlay').classList.add('show');
    $('#rotateOverlay').setAttribute('aria-hidden','false');
  }
  function closeRotate(){
    $('#rotateOverlay').classList.remove('show');
    $('#rotateOverlay').setAttribute('aria-hidden','true');
  }

  // ── Combat ──
  /** Intitulé du bouton d'attaque légère, selon qui se bat. */
  function setLightLabel(playerId){
    const beak = playerId !== 'coqfu' && playerId !== 'kfm' && playerId !== 'kfm720';
    const el = $('#btnLightLabel');
    if(el) el.textContent = tl(beak ? 'BEC' : 'POING');
  }

  function startFight(){
    closeRotate();
    if(!window.ChickenArena){ toast(tl('Moteur indisponible')); return; }
    const d = DIFFS[rtDiff], e = rtOpponent || rtRoster()[0];
    // En combat de coq, l'IA prend un combattant au hasard.
    const enemy = rtMode === 'rooster'
      ? ROOSTER_ROSTER[randomInt(0, ROOSTER_ROSTER.length-1)]
      : e;
    const playerId = rtMode === 'rooster' ? (rtOpponent?.id || 'coqfu') : 'coqfu';

    $('#rtLadderBadge').textContent = `${tl(d.label)} — ${tl(enemy.name).toUpperCase()}`;
    // Coq Fu Man se bat avec un corps d'humain : il donne des poings, pas des
    // coups de bec. Les vrais coqs gardent leur bec.
    setLightLabel(playerId);
    ChickenArena.muted = !soundEnabled;
    ChickenArena.resetTouch();
    rtActive = true;
    showScreen('realtime');
    ChickenArena.start({
      canvas: $('#rtCanvas'),
      playerId, enemyId: enemy.id, enemyPal: enemy.pal,
      decor: DECORS[enemy.decor] || DECORS.dojo,
      enemySkin: enemy.skin,
      playerName:'COQ FU MAN', enemyName: tl(enemy.name).toUpperCase(),
      playerStats:{ hp:210, power:1, defense:1 },
      enemyStats:{ hp:Math.round(enemy.hp * d.ehpMul), power:enemy.pow * d.epowMul,
                   defense:d.edefMul, ai:d.ai },
      time:60, best:2,
      onEnd: rtOnEnd
    });
    setTimeout(() => toast(`💬 ${tl(pick(TAUNTS.intro))}`), 900);
  }

  function rtOnEnd(result){
    rtActive = false;
    const d = DIFFS[rtDiff], e = rtOpponent || rtRoster()[0];
    if(++profile.fights >= 10) profile.achievements.veteran = true;
    if(result.win){
      const gain = Math.round(60 * d.xpMul * (1 + (e.xp/3000)));
      const before = profile.xp;
      profile.xp += gain; profile.feathers += Math.round(gain/3);
      profile.wins++; profile.streak++;
      profile.bestStreak = Math.max(profile.bestStreak, profile.streak);
      const ach = profile.achievements;
      ach.firstWin = true;
      if(profile.bestStreak >= 3) ach.streak3 = true;
      if(result.flawless) ach.perfect = true;
      if(rtDiff === 'hard') ach.tactician = true;
      if(rtMode === 'fight' && e.id === 'kfm720') ach.royal = true;
      saveProfile(); renderProfile();
      // Déblocages atteints grâce à ce gain
      const freshly = rtRoster().filter(x => x.holder && x.xp > before && x.xp <= profile.xp);
      const unlockTxt = freshly.length && isHolder
        ? `<p><b>🔓 ${tl('DÉBLOQUÉ :')} ${freshly.map(x=>tl(x.name)).join(', ')}</b></p>` : '';
      confetti(); playSound('win'); haptic('success');
      showModal(`<div style="font-size:52px">🏆</div>
        <h2>${tr('victory')}</h2>
        <p>💬 « ${tl(pick(TAUNTS.lose))} »</p>
        <div class="reward-line"><span class="reward-chip">+${gain} XP</span><span class="reward-chip">🪶 +${Math.round(gain/3)}</span></div>
        ${unlockTxt}
        <div class="modal-actions">
          <button class="modal-btn green" data-modal-action="rtRetry">${tl('REJOUER')}</button>
          <button class="modal-btn purple" data-modal-action="rtSelect">${tl('CHOISIR UN ADVERSAIRE')}</button>
          <button class="modal-btn orange" data-modal-action="rtMenu">${tr('menu')}</button>
        </div>`);
    }else{
      profile.losses++; profile.streak = 0;
      profile.xp += 10; saveProfile(); renderProfile();
      playSound('lose'); haptic('error');
      showModal(`<div style="font-size:52px">💀</div>
        <h2>GAME OVER</h2>
        <p>💬 « ${tl(pick(TAUNTS.win))} »</p>
        <div class="reward-line"><span class="reward-chip">+10 XP</span></div>
        <div class="modal-actions">
          <button class="modal-btn green" data-modal-action="rtRetry">${tl('REJOUER')}</button>
          <button class="modal-btn purple" data-modal-action="rtSelect">${tl('CHOISIR UN ADVERSAIRE')}</button>
          <button class="modal-btn orange" data-modal-action="rtMenu">${tr('menu')}</button>
        </div>`);
    }
  }

  /** Retour en arrière pendant un combat : confirmation puis GAME OVER. */
  function rtBack(){
    if(!rtActive){ rtToSelect(); return; }
    showModal(`<div style="font-size:48px">🏳️</div>
      <h2>${tl('ABANDON DU COMBAT ?')}</h2>
      <p>${tl('Quitter maintenant compte comme une défaite.')}</p>
      <div class="modal-actions">
        <button class="modal-btn orange" data-modal-action="rtForfeit">${tl('OUI, J’ABANDONNE')}</button>
        <button class="modal-btn purple" data-modal-action="close">${tl('CONTINUER LE COMBAT')}</button>
      </div>`);
  }
  function rtForfeit(){
    closeModal();
    window.ChickenArena?.stop();
    rtActive = false;
    profile.losses++; profile.streak = 0; saveProfile(); renderProfile();
    playSound('lose'); haptic('error');
    showModal(`<div style="font-size:52px">💀</div>
      <h2>GAME OVER</h2>
      <p>${tl('Tu as abandonné le combat.')}</p>
      <div class="modal-actions">
        <button class="modal-btn green" data-modal-action="rtRetry">${tl('REJOUER')}</button>
        <button class="modal-btn purple" data-modal-action="rtSelect">${tl('CHOISIR UN ADVERSAIRE')}</button>
        <button class="modal-btn orange" data-modal-action="rtMenu">${tr('menu')}</button>
      </div>`);
  }
  function rtToSelect(){
    closeModal();
    window.ChickenArena?.stop();
    rtActive = false;
    renderRoster();
    showScreen('select', false);
  }
  function rtQuit(){
    closeModal();
    window.ChickenArena?.stop();
    rtActive = false;
    goMenu();
  }

  /** LA STREET : progression en ville, vagues d'ennemis, armes ramassées. */
  function startStreet(){
    if(!window.ChickenArena || !window.ChickenStreet){ toast(tl('Moteur indisponible')); return; }
    bindRtControls();
    rtMode = 'street'; rtActive = true;
    const lives = window.ChickenStreet.livesFor(isHolder);
    $('#rtLadderBadge').textContent = `${tl('LA STREET')} — ${lives} ${L('VIE','LI')}${lives>1?L('S','VES'):L('','FE')}`;
    ChickenArena.muted = !soundEnabled;
    ChickenArena.resetTouch();
    setLightLabel('coqfu');
    showScreen('realtime');
    ChickenArena.start({
      canvas: $('#rtCanvas'),
      mode:'street', lives,
      playerId:'coqfu', enemyId:'kfm',
      decor: window.ChickenStreet.STREET_DECOR,
      playerName:'COQ FU MAN',
      // Le coq encaisse bien plus que les adversaires de rue.
      playerStats:{ hp:420, power:1.35, defense:1.6 },
      enemyStats:{ hp:40, power:0.9, defense:1, ai:0.35 },
      onEnd: streetOnEnd
    });
    setTimeout(()=>toast(tl('🌃 Bienvenue dans La Street. Ramasse ce qui tombe.')), 900);
  }

  /** Affiche le record d'éliminations sur le bouton du menu. */
  function renderStreetBest(){
    const el = $('#streetSub'); if(!el) return;
    const best = window.ChickenStreet?.bestKills?.() || 0;
    el.textContent = best > 0
      ? L(`Record : ${best} ennemi${best>1?'s':''} éliminé${best>1?'s':''}`, `Best: ${best} ${best>1?'enemies':'enemy'} down`)
      : tl('Ville sombre — avance, ramasse, survis');
  }

  function streetOnEnd(r){
    rtActive = false;
    const gain = Math.round(r.killed * 12 + r.wave * 25);
    profile.xp += gain; profile.feathers += Math.round(gain/4);
    saveProfile(); renderProfile();
    const record = window.ChickenStreet.saveKills(r.killed);
    renderStreetBest();
    playSound('lose'); haptic('error');
    showModal(`<div style="font-size:52px">${record ? '🏆' : '🌃'}</div>
      <h2>${tl(record ? 'NOUVEAU RECORD !' : 'FIN DE PARCOURS')}</h2>
      <p>${L(`Tu as descendu <b>${r.metres ?? 0} m</b> de rue et laissé <b>${r.killed}</b> corps derrière toi.`,`You walked <b>${r.metres ?? 0} m</b> down the street and left <b>${r.killed}</b> bodies behind.`)}</p>
      ${record ? '' : `<p style="font-size:12px;color:var(--muted);margin-top:-6px">${L('Ton record :','Your best:')} <b>${window.ChickenStreet.bestKills()}</b></p>`}
      <div class="reward-line"><span class="reward-chip">+${gain} XP</span><span class="reward-chip">🪶 +${Math.round(gain/4)}</span></div>
      <div class="modal-actions">
        <button class="modal-btn green" data-modal-action="streetRetry">${tl('RETOURNER DANS LA RUE')}</button>
        <button class="modal-btn purple" data-modal-action="rtMenu">${tr('menu')}</button>
      </div>`);
  }

  function bindRtControls(){
    if(rtBound) return; rtBound = true;
    const press = (key,on) => window.ChickenArena?.setTouch(key,on);
    $$('#rtPad .rt-dir').forEach(btn=>{
      const dir = btn.dataset.dir;
      const down = e=>{ e.preventDefault(); btn.classList.add('on'); press(dir,true); };
      const up   = e=>{ e.preventDefault(); btn.classList.remove('on'); press(dir,false); };
      btn.addEventListener('pointerdown',down);
      btn.addEventListener('pointerup',up); btn.addEventListener('pointerleave',up); btn.addEventListener('pointercancel',up);
    });
    $$('#rtButtons .rt-atk').forEach(btn=>{
      const b = btn.dataset.btn;
      const down = e=>{ e.preventDefault(); press(b,true); };
      const up   = e=>{ e.preventDefault(); press(b,false); };
      btn.addEventListener('pointerdown',down);
      btn.addEventListener('pointerup',up); btn.addEventListener('pointerleave',up); btn.addEventListener('pointercancel',up);
    });
    $('#rtBackBtn').addEventListener('click', rtBack);
    // Le bouton ŒUF suit la jauge de super : grisé, puis clignotant à 100 %.
    setInterval(() => {
      const btn = $('#eggBtn');
      if(!btn || !rtActive || !window.ChickenArena?.playerMeter) return;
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

  function initAudio(){
    if(!soundEnabled) return null;
    try{ audioCtx ||= new (window.AudioContext||window.webkitAudioContext)(); return audioCtx; }catch{return null;}
  }

  function playSound(type){
    const ctx=initAudio(); if(!ctx) return;
    const now=ctx.currentTime;
    const patterns={
      move:[[220,.05,.05]], hit:[[110,.08,.08],[75,.08,.04]], special:[[220,.1,.05],[440,.16,.08],[700,.22,.1]],
      win:[[523,.1,.08],[659,.1,.18],[784,.18,.3]], lose:[[220,.16,.05],[165,.22,.22]], start:[[330,.08,.04],[440,.1,.14]]
    };
    (patterns[type]||patterns.move).forEach(([freq,dur,delay])=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain(); osc.type=type==='hit'?'sawtooth':'triangle'; osc.frequency.value=freq;
      gain.gain.setValueAtTime(.0001,now+delay); gain.gain.exponentialRampToValueAtTime(.12,now+delay+.01); gain.gain.exponentialRampToValueAtTime(.0001,now+delay+dur);
      osc.connect(gain).connect(ctx.destination); osc.start(now+delay); osc.stop(now+delay+dur+.02);
    });
  }

  function toggleSound(){
    soundEnabled=!soundEnabled; localStorage.setItem(STORAGE.sound,JSON.stringify(soundEnabled));
    $('#soundBtn').textContent=soundEnabled?'🔊':'🔇'; if(soundEnabled) playSound('move');
  }

  function haptic(type){
    try{
      if(type==='success'||type==='error') tg?.HapticFeedback?.notificationOccurred(type);
      else tg?.HapticFeedback?.impactOccurred(type);
    }catch{}
  }

  function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
  function escapeHtml(str){return String(str).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));}

  function arenaDifficulty(){ return clamp(.92 + (profile.rating-900)/1000, .9, 1.45); }

  function bindEvents(){
    $$('[data-open-mode]').forEach(btn=>btn.addEventListener('click',()=>openMode(btn.dataset.openMode)));
    $('#profileBtn').addEventListener('click',()=>{renderProfile();showScreen('profile');});
    $('#realtimeBtn').addEventListener('click',()=>openSelect('fight'));
    $('#freeTrainingBtn').addEventListener('click',()=>openSelect('training'));
    $('#roosterFightBtn').addEventListener('click',()=>openSelect('rooster'));
    $('#duelOnlineBtn').addEventListener('click',()=>toast(tl('Duel en ligne : bientôt disponible !')));
    $('#streetBtn').addEventListener('click',startStreet);
    $('#walletBtn').addEventListener('click',goWallet);
    $('#flagFr').addEventListener('click',()=>setLang('fr'));
    $('#flagEn').addEventListener('click',()=>setLang('en'));
    $('#backBtn').addEventListener('click',goBack);
    $('#soundBtn').addEventListener('click',toggleSound);
    $('#arenaFightBtn').addEventListener('click',()=>{
      if(!selectedArenaFighter){toast(tr('selectFighter'));return;}
      const ids=Object.keys(CHARACTERS); const enemy=ids[randomInt(0,ids.length-1)];
      startBattle({mode:'arena',player:selectedArenaFighter,enemy,difficulty:arenaDifficulty()});
    });
    $('#duelStartBtn').addEventListener('click',()=>{
      if(!duelSelections[1]||!duelSelections[2]){toast(tr('selectFighter'));return;}
      startBattle({mode:'duel',player:duelSelections[1],enemy:duelSelections[2],difficulty:1});
    });
    $('#quitBattleBtn').addEventListener('click',quitBattle);
    $('#passReadyBtn').addEventListener('click',readyAfterPass);
    $('#modalOverlay').addEventListener('click',e=>{ if(e.target===e.currentTarget) closeModal(); });
    $('#modalContent').addEventListener('click',e=>{
      const btn=e.target.closest('[data-modal-action]'); if(btn) handleModalAction(btn.dataset.modalAction);
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'){
        if($('#modalOverlay').classList.contains('show')) closeModal();
        else if(currentScreen!=='menu'&&currentScreen!=='battle') goBack();
        return;
      }
      handlePadKey(e);
    });
    // Pick up a wallet linked on the same-origin wallet page after returning.
    window.addEventListener('focus', refreshAccess);
    window.addEventListener('storage', e=>{ if(e.key && e.key.startsWith('flc_')) refreshAccess(); });
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) refreshAccess(); });
  }

  const PAD_KEYS = {
    KeyJ:'peck', Digit1:'peck', KeyK:'wing', Digit2:'wing', KeyL:'feint', Digit3:'feint',
    KeyI:'crow', ArrowUp:'crow', KeyS:'guard', ArrowDown:'guard', KeyA:'dodge', ArrowLeft:'dodge',
    Space:'special', Enter:'special'
  };
  function handlePadKey(e){
    if(currentScreen!=='battle' || !battle || battle.busy || battle.over) return;
    const action = PAD_KEYS[e.code];
    if(!action) return;
    e.preventDefault();
    chooseAction(action);
  }

  function initPwa(){
    if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
  }

  function init(){
    initTelegram(); bindEvents(); applyLanguage(); renderCampaign(); renderArena(); renderDuel(); renderProfile(); renderStreetBest(); renderAccessState(); detectHolder(); initPwa();
  }

  document.addEventListener('DOMContentLoaded',init);
})();
