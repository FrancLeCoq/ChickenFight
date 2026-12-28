/* Traductions. Le texte français sert de clé ; un texte absent d'ici reste tel quel. */
(() => {
  'use strict';
  const EN = {
    // Menu
    'COMBAT':'FIGHT', '10 rivaux, 10 arènes — et ton coq évolue':'10 rivals, 10 arenas — and your rooster evolves',
    'LA STREET':'THE STREET', 'La faune de la nuit t’attend — avance, ramasse, survis':'The night critters await — advance, loot, survive',
    "Affronte d'autres joueurs en ligne":'Face other players online', 'Duel en ligne : bientôt disponible !':'Online duel: coming soon!',
    // Sélection
    'SÉLECTION':'SELECT', 'L’ÉCHELLE DES RIVAUX':'THE RIVAL LADDER', 'Dix rivaux à vaincre, dans l’ordre. Un niveau gagné se rejoue autant que tu veux.':'Ten rivals to beat, in order. Replay any level you have won as often as you like.',
    'FACILE':'EASY', 'MOYEN':'MEDIUM', 'DUR':'HARD', 'Adversaire prudent':'Careful opponent', 'Combat équilibré':'Balanced fight', 'Aucun répit':'No mercy',
    'Réservé aux holders $FRANC':'$FRANC holders only', 'Bats d’abord le rival précédent':'Beat the previous rival first',
    // Combattants
    'Le Coq':'The Rooster', 'Coq Valet':'Jack Rooster', 'Coq Capitaine':'Captain Rooster', 'Coq Royal':'Royal Rooster', 'Coq Phénix':'Phoenix Rooster',
    'Coq Noir':'Black Rooster', 'Le rival de la basse-cour':'The barnyard rival', 'Gouttière':'Gutter', 'Le matou des toits':'The rooftop tomcat', 'Le molosse de la casse':'The junkyard hound', 'Le lapin boxeur de la foire':'The fairground boxing rabbit', 'Le croco du marais':'The swamp croc', 'Le taureau de l’arène':'The bull of the arena',
    'Le gardien du temple':'The temple guardian', 'Tonnerre':'Thunder', 'Le colosse de la savane':'The savanna colossus', 'Chef Cocotte':'Chef Casserole', "L'humain au tablier":'The human in the apron',
    'Coquelin Ier':'Coquelin I', 'Sa Majesté le Coq Royal':'His Majesty the Royal Rooster', 'GORILLE GÉANT':'GIANT GORILLA', 'OURS GÉANT':'GIANT BEAR',
    // Métamorphoses
    'Cocorico fatal':'Fatal Cocorico', 'Lancer de cartes tranchantes':'Razor card throw', 'Boulet de canon et bordée royale':'Cannonball and royal broadside', 'Couronne boomerang et foudre royale':'Boomerang crown and royal lightning',
    'Boule de feu et envol du phénix':'Fireball and phoenix flight', 'Nouvelle technique':'New technique', 'CONTINUER':'CONTINUE',
    // Répliques
    'Cette basse-cour est trop petite pour deux.':'This barnyard is too small for the two of us.', 'Retourne pondre, Francis.':'Go back to laying eggs, Francis.', 'Ma place… est à toi…':'My spot… is yours…',
    'J’ai toujours aimé le poulet.':'I always loved chicken.', 'Miaou. Ronron. K.O.':'Meow. Purr. K.O.', 'Il me reste… huit vies !':'I still have… eight lives!',
    'Grrr… personne n’entre dans ma casse.':'Grrr… nobody enters my junkyard.', 'Va chercher ! …ta dignité.':'Go fetch! …your dignity.', 'Kaï kaï kaï !':'Yelp yelp yelp!',
    'Ouh ouh ! Le temple n’aime pas les plumes !':'Ooh ooh! The temple hates feathers!', 'Tu glisses comme une peau de banane.':'You slip like a banana peel.', 'Même mes bananes… sont vexées.':'Even my bananas… are upset.',
    'Je pique comme une abeille, je bondis comme… moi.':'I sting like a bee and hop like… me.', 'Dring ! Fin du match.':'Ding ding! Match over.', 'Je suis… dans les choux.':'I’m… in the cabbages.', 'Bienvenue dans mon marais, amuse-bouche.':'Welcome to my swamp, appetizer.', 'Clac. Bon appétit.':'Snap. Bon appétit.', 'Des larmes… de vrai croco.':'Tears… of a real croc.', 'Du rouge sur la crête ? Mauvaise idée.':'Red on your comb? Bad idea.', 'Olé.':'Olé.', 'J’ai vu… trente-six coqs.':'I’m seeing… thirty-six roosters.',
    'Je n’oublie jamais un visage. Surtout écrasé.':'I never forget a face. Especially a flattened one.', 'J’ai marché sur quelque chose ?':'Did I step on something?', 'Battu… par un poids plume ?!':'Beaten… by a featherweight?!',
    'Ce soir, coq au vin !':'Tonight: coq au vin!', 'Service ! Un coq bien cuit !':'Order up! One rooster, well done!', 'Je me mets… aux légumes.':'I’m switching… to vegetables.',
    'À genoux, volaille !':'On your knees, poultry!', 'La couronne reste sur ma tête.':'The crown stays on my head.', 'Le roi est mort… vive le Roi !':'The king is dead… long live the King!',
    // Boutons et messages
    'BEC':'PECK', 'AILE':'WING', 'PATTE':'KICK', 'ŒUF':'EGG', 'Clavier : flèches pour bouger · J bec · K aile · L patte · Espace œuf (jauge pleine)':'Keyboard: arrows to move · J peck · K wing · L kick · Space egg (full meter)',
    'REJOUER':'REPLAY', 'REVANCHE':'REMATCH', 'CHOISIR UN ADVERSAIRE':'CHOOSE AN OPPONENT', 'RIVAL SUIVANT':'NEXT RIVAL', 'DÉBLOQUER LA SUITE':'UNLOCK THE REST',
    'ABANDON DU COMBAT ?':'FORFEIT THE FIGHT?', 'Quitter maintenant compte comme une défaite.':'Leaving now counts as a defeat.', 'OUI, J’ABANDONNE':'YES, FORFEIT', 'CONTINUER LE COMBAT':'KEEP FIGHTING', 'Tu as abandonné le combat.':'You forfeited the fight.',
    'TOURNE TON ÉCRAN':'ROTATE YOUR SCREEN', 'Le combat est bien plus lisible en <b>mode paysage</b> : décor plus large et commandes sur les côtés.':'Fights are much easier to read in <b>landscape mode</b>: wider arena and controls on the sides.',
    "C'EST FAIT, JE COMBATS":"DONE, LET'S FIGHT", 'CONTINUER EN PORTRAIT':'STAY IN PORTRAIT',
    // La Street
    '🌃 Avance pour réveiller la faune. Ramasse ce qui tombe.':'🌃 Advance to wake the critters. Grab whatever drops.', 'NOUVEAU RECORD !':'NEW RECORD!', 'FIN DE PARCOURS':'END OF THE ROAD', 'RETOURNER DANS LA RUE':'BACK TO THE STREET',
    'PISTOLET':'PISTOL', 'ÉPÉE':'SWORD', 'ŒUFS':'EGGS', 'ÉCLAIR':'LIGHTNING', 'TEMPÊTE':'STORM', 'MAÏS':'CORN', 'ÉCLAIR !':'LIGHTNING!', 'TEMPÊTE !':'STORM!', 'AÏE !':'OUCH!', 'DEBOUT !':'GET UP!', 'AVANCE ▶▶':'GO ▶▶',
    'Nuit claire':'Clear night', 'Nuages et lune':'Clouds and moon', 'Pluie battante':'Pouring rain', 'Orage':'Thunderstorm', 'ÉLIMINÉS':'DOWN', 'MAINTENIR ŒUF':'HOLD EGG', 'touche ŒUF':'EGG button',
    // Combat
    'COMBAT !':'FIGHT!', 'TEMPS !':'TIME!', 'K.O. !':'K.O.!', 'COUPS':'HITS', '⚡ SUPER PRÊT !':'⚡ SUPER READY!', 'UPPERCUT !':'UPPERCUT!', 'SAUT PÉRILLEUX !':'SOMERSAULT!', 'PIROUETTE !':'PIROUETTE!', 'CHARGE !':'CHARGE!', 'COUP PLONGEANT !':'DIVE KICK!', 'ŒUF EXPLOSIF !':'EGG BOMB!',
    'RAFALE DE PLUMES !':'FEATHER BURST!', 'CARTES TRANCHANTES !':'RAZOR CARDS!', 'BOULET DE CANON !':'CANNONBALL!', 'COURONNE BOOMERANG !':'BOOMERANG CROWN!', 'BOULE DE FEU !':'FIREBALL!', 'BOULE DE POILS !':'HAIRBALL!', 'OUAF !':'WOOF!', 'BANANE BOOMERANG !':'BOOMERANG BANANA!', 'JET D’EAU !':'WATER JET!', 'COUTEAU VOLANT !':'FLYING KNIFE!', 'ORBE ROYAL !':'ROYAL ORB!', 'CAROTTES !':'CARROTS!', 'DENTIER VOLANT !':'FLYING DENTURES!', 'SABOT TELLURIQUE !':'EARTH HOOF!', 'PLUIE DE CAROTTES !':'CARROT RAIN!', 'RAZ-DE-MARÉE !':'TIDAL WAVE!', 'ENCIERRO !':'BULL RUN!',
    'COCORICO FATAL !':'FATAL COCORICO!', 'MAIN GAGNANTE !':'WINNING HAND!', 'BORDÉE ROYALE !':'ROYAL BROADSIDE!', 'DÉCRET ROYAL !':'ROYAL DECREE!', 'ENVOL DU PHÉNIX !':'PHOENIX FLIGHT!', 'NEUF VIES !':'NINE LIVES!', 'LA MEUTE !':'THE PACK!', 'TORNADE SIMIESQUE !':'MONKEY TORNADO!', 'SÉISME !':'EARTHQUAKE!', 'FLAMBÉE !':'FLAMBÉ!',
    // Enchaînements et carnet
    'MITRAILLETTE':'MACHINE BEAK', 'OURAGAN':'HURRICANE', 'FUSÉE':'ROCKET', 'MÉTÉORE':'METEOR', 'BÉLIER':'BATTERING RAM', 'COUP FANTÔME':'PHANTOM STRIKE', 'Disparaît, puis frappe de tous les côtés':'Vanishes, then strikes from every side', 'OMELETTE':'OMELETTE', 'SUPERNOVA':'SUPERNOVA',
    'Déluge de coups de bec, puis éjection':'A storm of pecks, then a launch', 'Toupie dévastatrice qui projette en l’air':'Devastating spin that sends them flying', 'Décollage vertical en deux impacts':'Vertical take-off, two impacts', 'Bond au ciel, puis écrasement explosif':'Leap to the sky, then an explosive crash', 'Charge foudroyante, tête la première':'Lightning charge, head first', 'Trois œufs explosifs d’un coup':'Three explosive eggs at once', 'Repousse tout, même quand tu te fais frapper':'Blasts everything away, even while you are being hit',
    'CARNET DE COUPS':'MOVE BOOK', 'REVOIR LE TUTORIEL':'REPLAY THE TUTORIAL', 'TUTORIEL':'TUTORIAL', 'Enchaînements : l’un après l’autre':'Combos: one after the other', 'Coups doubles : ensemble, un tiers de jauge':'Double hits: together, a third of the meter', 'Coup fatal : jauge pleine':'Finisher: full meter', 'Coups dirigés':'Directed moves', 'REPRENDRE':'RESUME', 'FERMER':'CLOSE',
    'JAUGE TROP BASSE':'METER TOO LOW', 'VARIE TES COUPS !':'MIX IT UP!', 'BRAVO !':'WELL DONE!', 'Uppercut':'Uppercut', 'Saut périlleux':'Somersault', 'Pirouette':'Pirouette', 'Projectile':'Projectile', 'Charge (de loin)':'Charge (from afar)',
    // Tutoriel
    'Salut, moi c’est <b>Francis</b> ! En une minute, je t’apprends à te battre. Fais juste ce que je te dis.':'Hi, I’m <b>Francis</b>! Give me one minute and I’ll teach you to fight. Just do what I say.', 'C’EST PARTI !':'LET’S GO!', 'PASSER':'SKIP', 'La rue s’éveille…':'The street is waking up…', 'AU COMBAT !':'TO BATTLE!',
    'Garde ton doigt sur <b>▶</b> pour t’approcher du Coq Noir.':'Keep your finger on <b>▶</b> to get close to the Black Rooster.', 'Tape <b>BEC</b> : c’est ton coup le plus rapide. Touche-le deux fois !':'Tap <b>PECK</b>: your fastest hit. Hit him twice!', 'L’<b>AILE</b> est lente mais très puissante. Essaie !':'The <b>WING</b> is slow but very strong. Try it!',
    'Le grand secret : <b>les enchaînements</b>. Tape trois fois <b>BEC</b>. Pas besoin d’aller vite.':'The big secret: <b>combos</b>. Tap <b>PECK</b> three times. No need to rush.', 'WAOUH ! LA MITRAILLETTE !':'WOW! THE MACHINE BEAK!', 'Attention, il attaque ! Garde ton doigt sur <b>◀</b> pour te protéger.':'Watch out, he attacks! Keep your finger on <b>◀</b> to guard.',
    'Coup double : tape <b>BEC</b> et <b>PATTE</b> en même temps, ou pose le pouce <b>entre les deux</b>. Il coûte un tiers de jauge.':'Double hit: tap <b>PECK</b> and <b>KICK</b> together, or put your thumb <b>between the two</b>. It costs a third of the meter.', 'SUPERNOVA !':'SUPERNOVA!', 'Ta jauge est pleine, l’<b>ŒUF</b> clignote : c’est ton coup fatal. Vas-y !':'Your meter is full and the <b>EGG</b> blinks: that’s your finisher. Go!', 'COCORICO !':'COCK-A-DOODLE-DOO!',
    'Tu es prêt ! Trois fois <b>AILE</b>, trois fois <b>PATTE</b>… mes autres coups secrets sont dans le carnet <b>📖</b>, à côté de la flèche retour. À toi de jouer !':'You’re ready! Three <b>WINGS</b>, three <b>KICKS</b>… my other secret moves are in the <b>📖</b> book, next to the back arrow. Your turn!'
  };
  /** Traduit un texte français dans la langue affichée. */
  window.CFText = s => document.documentElement.lang === 'en' && Object.hasOwn(EN, s) ? EN[s] : s;
})();
