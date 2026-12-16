// Catalogue des jeux : métadonnées, paramètres et règles.

const DIFF = { key: 'difficulty', label: 'Difficulté', options: [[1, 'Facile'], [2, 'Moyen'], [3, 'Difficile']] };

export const GAMES = [
  {
    id: 'queens', name: 'Couronnes', color: '#ff5b35',
    tag: 'Logique · placement',
    desc: 'Une couronne par ligne, par colonne et par couleur. Aucune ne se touche.',
    params: [{ key: 'size', label: 'Taille', options: [5, 6, 7, 8, 9, 10, 11].map((n) => [n, `${n}×${n}`]) }, DIFF],
    defaults: { size: 8, difficulty: 2 },
    rules: `<ul>
      <li>Place <b>une couronne</b> dans chaque <b>ligne</b>, chaque <b>colonne</b> et chaque <b>région de couleur</b>.</li>
      <li>Deux couronnes ne peuvent pas se <b>toucher</b>, même en diagonale.</li>
    </ul>
    <h4>Commandes</h4>
    <ul><li>1 tap : croix (case éliminée) · 2 taps : couronne · 3 taps : vide.</li>
    <li>Glisse depuis une case vide pour poser plein de croix d'un coup.</li></ul>`,
    load: () => import('./queens.js'),
  },
  {
    id: 'tango', name: 'Éclipse', color: '#f5b700',
    tag: 'Logique · binaire',
    desc: 'Soleils et lunes en équilibre, jamais trois à la suite, en respectant = et ×.',
    params: [{ key: 'size', label: 'Taille', options: [[4, '4×4'], [6, '6×6'], [8, '8×8']] }, DIFF],
    defaults: { size: 6, difficulty: 2 },
    rules: `<ul>
      <li>Remplis la grille de <b>soleils</b> et de <b>lunes</b>.</li>
      <li>Chaque ligne et chaque colonne contient <b>autant</b> de soleils que de lunes.</li>
      <li>Jamais <b>plus de 2</b> symboles identiques à la suite.</li>
      <li><b>=</b> : les deux cases sont identiques. <b>×</b> : elles sont opposées.</li>
    </ul>
    <h4>Commandes</h4><ul><li>Tap : soleil → lune → vide.</li></ul>`,
    load: () => import('./tango.js'),
  },
  {
    id: 'zip', name: 'Fil', color: '#2f5bff',
    tag: 'Logique · chemin',
    desc: 'Trace un seul fil qui relie les numéros dans l’ordre et passe par toutes les cases.',
    params: [
      { key: 'size', label: 'Taille', options: [5, 6, 7, 8].map((n) => [n, `${n}×${n}`]) },
      DIFF,
      { key: 'walls', label: 'Murs', type: 'bool' },
    ],
    defaults: { size: 6, difficulty: 2, walls: true },
    rules: `<ul>
      <li>Pars du <b>1</b> et trace un chemin continu (horizontal / vertical).</li>
      <li>Passe par les numéros <b>dans l’ordre</b> et termine sur le <b>dernier</b>.</li>
      <li>Le fil doit couvrir <b>toutes les cases</b>, sans traverser les murs.</li>
    </ul>
    <h4>Commandes</h4><ul><li>Glisse pour tracer. Reviens en arrière sur le fil pour l’effacer.</li></ul>`,
    load: () => import('./zip.js'),
  },
  {
    id: 'sudoku', name: 'Sudoku', color: '#12a36b',
    tag: 'Logique · chiffres',
    desc: 'Le classique en format express : 6×6 par défaut, 4×4 ou 9×9 si tu veux.',
    params: [{ key: 'size', label: 'Taille', options: [[4, '4×4'], [6, '6×6'], [9, '9×9']] }, DIFF],
    defaults: { size: 6, difficulty: 2 },
    rules: `<ul>
      <li>Chaque <b>ligne</b>, <b>colonne</b> et <b>bloc</b> contient chaque chiffre une seule fois.</li>
    </ul>
    <h4>Commandes</h4><ul><li>Sélectionne une case puis un chiffre (ou le clavier). Le crayon active les notes.</li></ul>`,
    load: () => import('./sudoku.js'),
  },
  {
    id: 'patches', name: 'Parcelles', color: '#00a6b8',
    tag: 'Logique · découpage',
    desc: 'Découpe la grille en rectangles : un indice par parcelle, la bonne surface, la bonne forme.',
    params: [{ key: 'size', label: 'Taille', options: [5, 6, 7, 8, 9, 10].map((n) => [n, `${n}×${n}`]) }, DIFF],
    defaults: { size: 6, difficulty: 2 },
    rules: `<ul>
      <li>Découpe toute la grille en <b>rectangles</b>, sans trou ni chevauchement.</li>
      <li>Chaque rectangle contient <b>exactement un indice</b> ; sa <b>surface</b> = le nombre.</li>
      <li>La forme derrière le nombre impose : <b>carré</b>, <b>large</b> (plus large que haut), <b>haut</b> (plus haut que large) ou <b>libre</b> (pointillés).</li>
    </ul>
    <h4>Commandes</h4><ul><li>Glisse d’un coin à l’autre pour tracer. Tap sur une parcelle pour la retirer.</li></ul>`,
    load: () => import('./patches.js'),
  },
  {
    id: 'fusion', name: 'Fusion', color: '#e8418c',
    tag: 'Calcul · stratégie',
    desc: 'Fusionne les nombres identiques voisins jusqu’à n’en garder qu’un seul.',
    params: [{ key: 'size', label: 'Taille', options: [[4, '4×4'], [5, '5×5'], [6, '6×6']] }, DIFF],
    defaults: { size: 5, difficulty: 2 },
    rules: `<ul>
      <li>Glisse un nombre sur un <b>voisin identique</b> (haut, bas, gauche, droite).</li>
      <li>La case d’arrivée devient la <b>somme</b>, la case de départ se <b>vide</b>.</li>
      <li>Gagne en ne laissant <b>qu’un seul nombre</b>. Attention aux impasses !</li>
    </ul>
    <h4>Commandes</h4><ul><li>Glisse une tuile sur sa voisine, ou tape l’une puis l’autre.</li></ul>`,
    load: () => import('./fusion.js'),
  },
];

export const byId = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export function cfgKey(game, params) {
  const g = byId[game];
  return g.params.map((p) => `${p.key}:${params[p.key]}`).join(',');
}

export function cfgLabel(game, params) {
  const g = byId[game];
  return g.params.map((p) => {
    const v = params[p.key];
    if (p.type === 'bool') return v ? p.label : `sans ${p.label.toLowerCase()}`;
    const o = p.options.find((x) => x[0] === v);
    return o ? o[1] : v;
  }).join(' · ');
}
