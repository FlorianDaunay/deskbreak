// Génère dans un Web Worker (repli sur le thread principal), avec cache + préchargement.
import { runGenerator, seedKey } from './generate.js';

let worker = null;
let workerOk = true;
let nextId = 1;
const waiting = new Map();
const cache = new Map();

function getWorker() {
  if (!workerOk) return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL('../worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const w = waiting.get(e.data.id);
      if (!w) return;
      waiting.delete(e.data.id);
      if (e.data.error) w.reject(new Error(e.data.error)); else w.resolve(e.data.puzzle);
    };
    worker.onerror = () => {
      workerOk = false;
      worker = null;
      for (const w of waiting.values()) w.fallback();
      waiting.clear();
    };
  } catch {
    workerOk = false;
    worker = null;
  }
  return worker;
}

export function generate(game, params, seed) {
  const key = seedKey(game, params, seed);
  if (cache.has(key)) return cache.get(key);
  const p = new Promise((resolve, reject) => {
    const fallback = () => runGenerator(game, params, seed).then(resolve, reject);
    const w = getWorker();
    if (!w) return fallback();
    const id = nextId++;
    waiting.set(id, { resolve, reject: () => fallback(), fallback });
    w.postMessage({ id, game, params, seed });
  });
  cache.set(key, p);
  if (cache.size > 40) cache.delete(cache.keys().next().value);
  return p;
}

export const prefetch = (game, params, seed) => { generate(game, params, seed).catch(() => {}); };
