# 🐓 ChickenFight

Jeu de combat animalier de l'univers **Francis Le Coq**, conçu pour son mini-app Telegram.

## Une création originale

Moteur, personnages, animations, décors, effets, sons et musique sont écrits pour ce jeu : tout est **dessiné et synthétisé par le code**, sans sprite ni fichier audio tiers. Les illustrations de Francis (`assets/`) appartiennent au projet. Seules ressources tierces : [three.js](https://threejs.org) (licence MIT, `lib/`) pour La Street en 3D, les polices Bangers et Fredoka (Google Fonts, licence OFL) et le SDK Telegram WebApp.

## Modes

- **Combat** : dix rivaux dans l'ordre — Coq Noir, Gouttière (chat), Jab (lapin), Brutus (chien), Banano (singe), Bayou (crocodile), Tonnerre (éléphant), Matador (taureau), Chef Cocotte (humain), Coquelin Iᵉʳ (coq royal). Trois difficultés ; un niveau gagné se rejoue librement.
- **La Street** : une rue sans fin **en 3D temps réel**, peuplée d'animaux, avec armes à ramasser, pouvoirs, géants et record local. On y joue toujours sa meilleure forme débloquée.
- **Duel online** : bientôt.

Le premier rival et La Street (1 vie) sont ouverts à tous. Les holders `$FRANC` accèdent à toute l'échelle et à 4 vies.

## Métamorphoses

| Forme | Condition | Technique | Coup fatal |
|---|---|---|---|
| Le Coq | départ | rafale de plumes | Cocorico fatal |
| Coq Valet | battre le niveau 4 | cartes tranchantes | Main gagnante |
| Coq Capitaine | battre le niveau 5 | boulet de canon | Bordée royale |
| Coq Royal | battre le niveau 7 | couronne boomerang | Décret royal |
| Coq Phénix | battre le niveau 8 | boule de feu | Envol du phénix |

## Commandes

`◀ ▶` bouger / garde en reculant · `▲` sauter · `▼` s'accroupir · **BEC** (J) · **AILE** (K) · **PATTE** (L) · **ŒUF** (Espace).
▲+bec uppercut · ▲+aile saut périlleux · ▼+aile projectile · ▼+patte pirouette · ▶+bec charge (de loin) · ▼▶+bec œuf explosif.

**Enchaînements** (l'un après l'autre, sans se presser) :

| Touches | Coup |
|---|---|
| bec, bec, bec | Mitraillette |
| patte, patte, patte | Fusée |
| aile, aile, aile | Ouragan |
| bec, patte, aile | Météore |
| patte, patte, bec | Bélier |
| patte, patte, aile | Coup fantôme : il disparaît, puis frappe de tous les côtés |

**Coups doubles** (ensemble, un tiers de jauge) : bec+aile *Omelette* · bec+patte *Supernova*.
Répéter le même enchaînement l'affaiblit. Le tutoriel (`js/tuto.js`) s'affiche avant le premier combat ; le carnet 📖 rappelle tous les coups.

## Code

| Fichier | Rôle |
|---|---|
| `js/art/` | squelette, coqs, bêtes, gestes, décors, ville |
| `js/fighters.js` | statistiques, coups, échelle, métamorphoses |
| `js/engine.js` | moteur 60 images/s : états, impacts, IA, caméra, HUD, qualité adaptative |
| `js/street.js` | règles de La Street |
| `js/street3d.js`, `js/3d/` | La Street en 3D : chargement, rendu, modèles, ville, mise en scène. Sans WebGL 2 ou sur un appareil trop lent, le décor 2D (`js/art/city.js`) prend le relais |
| `js/fx.js`, `js/sound.js` | effets et projectiles, sons et musique |
| `js/app.js`, `js/lang.js` | menus, progression, holders, traductions |

Aucune compilation : `python3 -m http.server 8080`. Pour simuler un holder : `localStorage.setItem('flc_holder','true')`.

## Vérification holder

`POST` de `initData` vers `…/functions/v1/check-franc`, résultat mis en cache sous `flc_holder`, `flc_balance`, `flc_reason`, `flc_walletLinked`. Progression locale : `flc_fight_profile_v1`.
