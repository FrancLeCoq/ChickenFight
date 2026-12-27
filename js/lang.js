/* Traductions. Le texte français sert de clé ; un texte absent d'ici reste tel quel. */
(() => {
  'use strict';
  const EN = {
    // Menu
    'ENTRAÎNEMENT LIBRE':'FREE TRAINING', 'Répète tes gestes, sans pression':'Practise your moves, no pressure',
    'COMBAT':'FIGHT', '7 rivaux, 7 arènes — et ton coq évolue':'7 rivals, 7 arenas — and your rooster evolves',
    'LA STREET':'THE STREET', 'La faune de la nuit t’attend — avance, ramasse, survis':'The night critters await — advance, loot, survive',
    "Affronte d'autres joueurs en ligne":'Face other players online', 'Duel en ligne : bientôt disponible !':'Online duel: coming soon!',
    // Sélection
    'SÉLECTION':'SELECT', 'L’ÉCHELLE DES RIVAUX':'THE RIVAL LADDER', 'Pas de chrono, vie qui se régénère : répète tes gestes.':'No timer, regenerating health: practise your moves.',
    'Sept rivaux à vaincre, dans l’ordre. Ton coq évolue en chemin.':'Seven rivals to beat, in order. Your rooster evolves along the way.',
    'FACILE':'EASY', 'MOYEN':'MEDIUM', 'DUR':'HARD', 'Adversaire prudent':'Careful opponent', 'Combat équilibré':'Balanced fight', 'Aucun répit':'No mercy',
    'Réservé aux holders $FRANC':'$FRANC holders only', 'Bats d’abord le rival précédent':'Beat the previous rival first',
    // Combattants
    'Le Coq':'The Rooster', 'Coq Valet':'Jack Rooster', 'Coq Capitaine':'Captain Rooster', 'Coq Royal':'Royal Rooster', 'Coq Phénix':'Phoenix Rooster',
    'Coq Noir':'Black Rooster', 'Le rival de la basse-cour':'The barnyard rival', 'Gouttière':'Gutter', 'Le matou des toits':'The rooftop tomcat', 'Le molosse de la casse':'The junkyard hound',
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
    'Je n’oublie jamais un visage. Surtout écrasé.':'I never forget a face. Especially a flattened one.', 'J’ai marché sur quelque chose ?':'Did I step on something?', 'Battu… par un poids plume ?!':'Beaten… by a featherweight?!',
    'Ce soir, coq au vin !':'Tonight: coq au vin!', 'Service ! Un coq bien cuit !':'Order up! One rooster, well done!', 'Je me mets… aux légumes.':'I’m switching… to vegetables.',
    'À genoux, volaille !':'On your knees, poultry!', 'La couronne reste sur ma tête.':'The crown stays on my head.', 'Le roi est mort… vive le Roi !':'The king is dead… long live the King!',
    // Boutons et messages
    'BEC':'PECK', 'AILE':'WING', 'PATTE':'KICK', 'ŒUF':'EGG', 'Clavier : ◀▶ déplacer · ▲ saut · ▼ bas · J bec · K aile · L patte · Espace œuf (jauge pleine)':'Keyboard: ◀▶ move · ▲ jump · ▼ low · J peck · K wing · L kick · Space egg (full meter)',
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
    'RAFALE DE PLUMES !':'FEATHER BURST!', 'CARTES TRANCHANTES !':'RAZOR CARDS!', 'BOULET DE CANON !':'CANNONBALL!', 'COURONNE BOOMERANG !':'BOOMERANG CROWN!', 'BOULE DE FEU !':'FIREBALL!', 'BOULE DE POILS !':'HAIRBALL!', 'OUAF !':'WOOF!', 'BANANE BOOMERANG !':'BOOMERANG BANANA!', 'JET D’EAU !':'WATER JET!', 'COUTEAU VOLANT !':'FLYING KNIFE!', 'ORBE ROYAL !':'ROYAL ORB!',
    'COCORICO FATAL !':'FATAL COCORICO!', 'MAIN GAGNANTE !':'WINNING HAND!', 'BORDÉE ROYALE !':'ROYAL BROADSIDE!', 'DÉCRET ROYAL !':'ROYAL DECREE!', 'ENVOL DU PHÉNIX !':'PHOENIX FLIGHT!', 'NEUF VIES !':'NINE LIVES!', 'LA MEUTE !':'THE PACK!', 'TORNADE SIMIESQUE !':'MONKEY TORNADO!', 'SÉISME !':'EARTHQUAKE!', 'FLAMBÉE !':'FLAMBÉ!',
    '▲ + BEC':'▲ + PECK', '▲ + AILE':'▲ + WING', '▼ + PATTE':'▼ + KICK', '▼ + AILE':'▼ + WING', '▶ + BEC':'▶ + PECK', '▼ ▶ + BEC':'▼ ▶ + PECK', 'Uppercut':'Uppercut', 'Saut périlleux':'Somersault', 'Pirouette':'Pirouette', 'Projectile':'Projectile', 'Charge':'Charge', 'Œuf explosif':'Egg bomb'
  };
  /** Traduit un texte français dans la langue affichée. */
  window.CFText = s => document.documentElement.lang === 'en' && Object.hasOwn(EN, s) ? EN[s] : s;
})();
