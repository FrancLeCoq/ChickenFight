# 🐓 ChickenFight

Jeu de combat animalier de l'univers **Francis Le Coq**, conçu pour son mini-app Telegram.

## Une création originale

Moteur, personnages, animations, décors, effets, sons et musique sont écrits pour ce jeu : tout est **dessiné et synthétisé par le code**, sans sprite, moteur ni fichier audio tiers. Les illustrations de Francis (`assets/`) appartiennent au projet. Seules ressources externes : les polices Bangers et Fredoka (Google Fonts, licence OFL) et le SDK Telegram WebApp.

## Modes

- **Entraînement libre** : sans chrono, vie régénérée, liste des coups à l'écran.
- **Combat** : sept rivaux dans l'ordre — Coq Noir, Gouttière (chat), Brutus (chien), Banano (singe), Tonnerre (éléphant), Chef Cocotte (humain), Coquelin Iᵉʳ (coq royal). Trois difficultés.
- **La Street** : une rue sans fin peuplée d'animaux, armes à ramasser, pouvoirs, géants, record local.
- **Duel online** : bientôt.

Le premier rival, l'entraînement et La Street (1 vie) sont ouverts à tous. Les holders `$FRANC` accèdent à toute l'échelle et à 4 vies.

## Métamorphoses

| Forme | Condition | Technique | Coup fatal |
|---|---|---|---|
| Le Coq | départ | rafale de plumes | Cocorico fatal |
| Coq Valet | battre le chat | cartes tranchantes | Main gagnante |
| Coq Capitaine | battre le singe | boulet de canon | Bordée royale |
| Coq Royal | battre le Coq Royal | couronne boomerang | Décret royal |
| Coq Phénix | battre les 7 rivaux en DUR | boule de feu | Envol du phénix |

## Commandes

`◀ ▶` bouger / garde en reculant · `▲` sauter · `▼` s'accroupir · **BEC** (J) · **AILE** (K) · **PATTE** (L) · **ŒUF** (Espace).
▲+bec uppercut · ▲+aile saut périlleux · ▼+aile projectile · ▼+patte pirouette · ▶+bec charge (de loin) · ▼▶+bec œuf explosif.

**Enchaînements** (l'un après l'autre, sans se presser) : bec bec bec *Mitraillette* · bec bec patte *Ouragan* · bec bec aile *Fusée* · bec patte aile *Météore* · patte patte bec *Bélier*.
**Coups doubles** (ensemble, un tiers de jauge) : bec+aile *Omelette* · bec+patte *Supernova*.
Répéter le même enchaînement l'affaiblit. Le tutoriel (`js/tuto.js`) s'affiche avant le premier combat ; le carnet 📖 rappelle tous les coups.

## Code

| Fichier | Rôle |
|---|---|
| `js/art/` | squelette, coqs, bêtes, gestes, décors, ville |
| `js/fighters.js` | statistiques, coups, échelle, métamorphoses |
| `js/engine.js` | moteur 60 images/s : états, impacts, IA, caméra, HUD, qualité adaptative |
| `js/street.js` | La Street |
| `js/fx.js`, `js/sound.js` | effets et projectiles, sons et musique |
| `js/app.js`, `js/lang.js` | menus, progression, holders, traductions |

Aucune compilation : `python3 -m http.server 8080`. Pour simuler un holder : `localStorage.setItem('flc_holder','true')`.

## Vérification holder

`POST` de `initData` vers `…/functions/v1/check-franc`, résultat mis en cache sous `flc_holder`, `flc_balance`, `flc_reason`, `flc_walletLinked`. Progression locale : `flc_fight_profile_v1`.
