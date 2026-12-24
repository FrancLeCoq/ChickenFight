/* Traductions des textes affichés hors du dictionnaire principal (app.js) :
   modes de combat, noms, répliques, HUD du moteur, La Street.
   Le texte français sert de clé ; un texte absent d'ici reste tel quel. */
(() => {
  'use strict';
  const EN = {
    // Menu
    'ENTRAÎNEMENT LIBRE':'FREE TRAINING', 'Affronte Kung Fu Man — choisis ton intensité':'Face Kung Fu Man — pick your intensity',
    'COMBAT':'FIGHT', 'Campagne — 11 combattants, décors variés':'Campaign — 11 fighters, varied arenas',
    'COMBAT DE COQ':'ROOSTER FIGHT', "Les vrais coqs s'affrontent — débloque-les":'Real roosters clash — unlock them all',
    'LA STREET':'THE STREET', 'Ville sombre — avance, ramasse, survis':'Dark city — advance, loot, survive',
    "Affronte d'autres joueurs en ligne":'Face other players online', 'BIENTÔT':'SOON',
    'SÉLECTION':'SELECT', 'Moteur indisponible':'Engine unavailable', 'Duel en ligne : bientôt disponible !':'Online duel: coming soon!',
    // Sélection
    "Choisis l'intensité, puis ton adversaire.":'Pick the intensity, then your opponent.',
    'Affronte Kung Fu Man et règle l’intensité.':'Face Kung Fu Man and set the intensity.',
    'Les coqs s’affrontent. L’IA prend un combattant au hasard.':'Roosters clash. The AI picks a random fighter.',
    'FACILE':'EASY', 'MOYEN':'MEDIUM', 'DUR':'HARD',
    'Adversaire prudent':'Careful opponent', 'Combat équilibré':'Balanced fight', 'Aucun répit':'No mercy',
    'Réservé aux holders $FRANC':'$FRANC holders only', 'tous les combattants accessibles sont débloqués':'every available fighter is unlocked',
    // Combattants
    'Le Spadassin':'The Swordsman', 'Le Givré':'The Frozen One', 'L’Ombre':'The Shadow', 'Le Brasier':'The Blaze',
    'Le Marécageux':'The Swamp Thing', 'Le Nomade':'The Nomad', 'L’Orageux':'The Stormbringer', 'Le Rageux':'The Raging One',
    'Le Ninja':'The Ninja', 'Le Grand Maître':'The Grand Master', 'Le Valet':'The Jack', 'La Reine':'The Queen', 'Le Roi':'The King',
    'Le maître du dojo':'Master of the dojo', 'Rapide et imprévisible':'Fast and unpredictable', 'Encaisse et contre':'Absorbs and counters',
    'Frappe sans prévenir':'Strikes without warning', 'Coups incendiaires':'Blazing strikes', 'Lent mais increvable':'Slow but unbreakable',
    'Endurance du désert':'Desert endurance', 'Frappe comme la foudre':'Strikes like lightning', 'Souple et insaisissable':'Agile and elusive',
    'Ombre des toits':'Rooftop shadow', 'Le boss ultime':'The ultimate boss', 'Ton champion':'Your champion',
    'Lance son épée':'Throws a sword', 'Couronne tranchante':'Razor-sharp crown', 'Décret royal dévastateur':'Devastating royal decree',
    // Répliques
    'Tu vas plumer, gamin !':"You're getting plucked, kid!", 'On va voir ce que tu as dans le gésier.':"Let's see what you've got in the gizzard.",
    'Prépare-toi à finir en cocotte.':'Get ready to end up in the pot.', 'Le poulailler tremble déjà.':'The coop is already shaking.',
    'Retourne pondre.':'Go back to laying eggs.', 'Le poulailler a un nouveau maître.':'The coop has a new master.', 'C’était couru d’avance.':'Never in doubt.',
    'Impossible… un coq m’a battu ?!':'Impossible… beaten by a rooster?!', 'Tu as gagné… pour cette fois.':'You win… this time.',
    // Boutons et messages
    'BEC':'PECK', 'POING':'PUNCH', 'AILE':'WING', 'PATTE':'KICK', 'ŒUF':'EGG',
    'Clavier : ◀▶ déplacer · ▲ saut · ▼ garde/bas · J bec · L patte · K aile · Espace œuf (jauge pleine, ou →↓ + œuf)':'Keyboard: ◀▶ move · ▲ jump · ▼ guard/low · J peck · L kick · K wing · Space egg (full meter, or →↓ + egg)',
    'REJOUER':'REPLAY', 'CHOISIR UN ADVERSAIRE':'CHOOSE AN OPPONENT', 'DÉBLOQUÉ :':'UNLOCKED:',
    'ABANDON DU COMBAT ?':'FORFEIT THE FIGHT?', 'Quitter maintenant compte comme une défaite.':'Leaving now counts as a defeat.',
    'OUI, J’ABANDONNE':'YES, FORFEIT', 'CONTINUER LE COMBAT':'KEEP FIGHTING', 'Tu as abandonné le combat.':'You forfeited the fight.',
    'TOURNE TON ÉCRAN':'ROTATE YOUR SCREEN',
    'Le combat est bien plus lisible en <b>mode paysage</b> : décor plus large et commandes sur les côtés.':'Fights are much easier to read in <b>landscape mode</b>: wider arena and controls on the sides.',
    "C'EST FAIT, JE COMBATS":"DONE, LET'S FIGHT", 'CONTINUER EN PORTRAIT':'STAY IN PORTRAIT',
    // La Street
    '🌃 Bienvenue dans La Street. Ramasse ce qui tombe.':'🌃 Welcome to The Street. Grab whatever drops.',
    'NOUVEAU RECORD !':'NEW RECORD!', 'FIN DE PARCOURS':'END OF THE ROAD', 'RETOURNER DANS LA RUE':'BACK TO THE STREET',
    'PISTOLET':'PISTOL', 'ÉPÉE':'SWORD', 'ŒUFS':'EGGS', 'ÉCLAIR':'LIGHTNING', 'TEMPÊTE':'STORM', 'ÉCLAIR !':'LIGHTNING!', 'TEMPÊTE !':'STORM!',
    'NINJA GÉANT':'GIANT NINJA', 'REINE GÉANTE':'GIANT QUEEN', 'ARME ÉPUISÉE':'OUT OF AMMO',
    'Nuit claire':'Clear night', 'Nuages et lune':'Clouds and moon', 'Pluie battante':'Pouring rain', 'Orage':'Thunderstorm',
    'ÉLIMINÉS':'DOWN', 'MAINTENIR ŒUF':'HOLD EGG', 'touche ŒUF':'EGG button', 'aucune arme — ramasse ce qui tombe':'no weapon — grab what drops',
    // Moteur
    'COMBAT !':'FIGHT!', 'TEMPS !':'TIME!', 'K.O. !':'K.O.!', '⚡ SUPER PRÊT !':'⚡ SUPER READY!',
    'COUP DE PIED SAUTÉ !':'JUMP KICK!', 'UPPERCUT DU COQ !':'ROOSTER UPPERCUT!', 'PIROUETTE !':'PIROUETTE!', 'SAUT PÉRILLEUX !':'SOMERSAULT!',
    'CHARGE DU COQ !':'ROOSTER CHARGE!', 'COQ ASCENDANT !':'RISING ROOSTER!', 'RETOURNÉ !':'BACKFLIP!', 'COCORICO FATAL !':'FATAL COCORICO!'
  };
  /** Traduit un texte français dans la langue affichée. */
  window.CFText = s => document.documentElement.lang === 'en' && Object.hasOwn(EN, s) ? EN[s] : s;
  /** Choisit entre deux textes (pour les phrases avec des nombres). */
  window.CFPick = (fr, en) => document.documentElement.lang === 'en' ? en : fr;
})();
