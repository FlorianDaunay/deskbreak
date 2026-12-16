import { createRng } from './rng.js';

const loaders = {
  queens: () => import('../gen/queens.js'),
  tango: () => import('../gen/tango.js'),
  zip: () => import('../gen/zip.js'),
  sudoku: () => import('../gen/sudoku.js'),
  patches: () => import('../gen/patches.js'),
  fusion: () => import('../gen/fusion.js'),
};

export function seedKey(game, params, seed) {
  const p = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&');
  return `${game}|${p}|${seed}`;
}

export async function runGenerator(game, params, seed) {
  const mod = await loaders[game]();
  const t = performance.now();
  const puzzle = mod.generate(params, createRng(seedKey(game, params, seed)));
  puzzle.genMs = Math.round(performance.now() - t);
  return puzzle;
}
