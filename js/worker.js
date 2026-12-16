// Worker de génération : garde l'interface fluide même pour les grandes grilles.
import { runGenerator } from './core/generate.js';

self.onmessage = async (e) => {
  const { id, game, params, seed } = e.data;
  try {
    const puzzle = await runGenerator(game, params, seed);
    self.postMessage({ id, puzzle });
  } catch (err) {
    self.postMessage({ id, error: String(err && err.message || err) });
  }
};
