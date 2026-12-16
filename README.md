# deskbreak

Casse-têtes logiques **générés à l’infini**, jouables sur PC et mobile, hébergés sur GitHub Pages.

| Jeu | Principe |
| --- | --- |
| **Couronnes** | Une couronne par ligne, colonne et région ; aucune ne se touche (même en diagonale). |
| **Éclipse** | Soleils / lunes : autant de chaque par ligne et colonne, jamais 3 à la suite, signes `=` et `×`. |
| **Fil** | Un chemin unique qui relie les numéros dans l’ordre et couvre toutes les cases (murs optionnels). |
| **Sudoku** | 4×4, 6×6 ou 9×9. |
| **Parcelles** | Découper la grille en rectangles : un indice par rectangle, surface = nombre, forme imposée. |
| **Fusion** | Glisser un nombre sur un voisin identique (somme) jusqu’à n’en garder qu’un. |

## Fonctionnalités

- Génération instantanée (Web Worker), **solution unique garantie** pour les jeux logiques.
- Réglages par jeu : taille, difficulté, murs… et **graine** partageable par lien.
- **Défi du jour** identique pour tout le monde.
- Annuler, vider, indices, chrono, confettis à la victoire.
- **Stats locales** (localStorage) : records, séries, calendrier d’activité.
- Thème clair / sombre, installable (PWA) et jouable hors-ligne.

## Algorithmes

- **Couronnes** : placement aléatoire, croissance pondérée des régions, puis réparation : tant qu’une 2ᵉ solution existe, une de ses cases change de région (la solution d’origine reste valide). Note de difficulté par déductions humaines.
- **Éclipse** : solveur par motifs de lignes en bitmasks, retrait d’indices tant que la solution reste unique.
- **Fil** : chemin hamiltonien aléatoire (mouvements *backbite*), solveur DFS avec élagage connexité/degré, retrait des numéros.
- **Sudoku** : solveur bitmask + MRV.
- **Parcelles** : partition aléatoire en rectangles, solveur de couverture exacte, masquage progressif des formes.
- **Fusion** : génération à rebours (on « casse » une tuile en deux moitiés voisines) ; difficulté mesurée par la part d’états encore gagnables.

## Lancer en local

Site 100 % statique, aucune dépendance :

```sh
npx serve .   # ou n'importe quel serveur statique
```
