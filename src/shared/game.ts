import {
  IDIOMS,
  IDIOMS_PER_DAY,
  LAUNCH_DAY_UTC,
  MAX_POINTS,
  OPTIONS_PER_IDIOM,
  type Idiom,
} from './idioms';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Puzzle number for a given moment (1 = launch day, UTC). */
export const dayNumberFor = (now: number): number =>
  Math.max(1, Math.floor((now - LAUNCH_DAY_UTC) / DAY_MS) + 1);

/** Small deterministic PRNG so every player gets the same option order. */
export const seededRandom = (seed: string): (() => number) => {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
};

export const shuffle = <T>(items: readonly T[], seed: string): T[] => {
  const out = [...items];
  const rnd = seededRandom(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a === undefined || b === undefined) continue;
    out[i] = b;
    out[j] = a;
  }
  return out;
};

/** The full idiom pool: curated idioms first, then approved community idioms. */
export const buildPool = (extra: readonly Idiom[]): Idiom[] => [...IDIOMS, ...extra];

/** Idioms for a puzzle day. Cycles through the pool once it runs out. */
export const idiomsForDay = (day: number, pool: readonly Idiom[]): Idiom[] => {
  const out: Idiom[] = [];
  if (pool.length === 0) return out;
  for (let k = 0; k < IDIOMS_PER_DAY; k++) {
    const idx = ((day - 1) * IDIOMS_PER_DAY + k) % pool.length;
    const idiom = pool[idx];
    if (idiom) out.push(idiom);
  }
  return out;
};

/** Answer options (meanings) for one idiom: the real one plus decoys from other idioms. */
export const optionsFor = (idiom: Idiom, pool: readonly Idiom[], day: number): string[] => {
  const decoyPool = pool
    .filter((o) => o.id !== idiom.id && o.meaning !== idiom.meaning)
    .map((o) => o.meaning);
  const decoys = shuffle([...new Set(decoyPool)], `decoy:${day}:${idiom.id}`).slice(
    0,
    OPTIONS_PER_IDIOM - 1
  );
  return shuffle([idiom.meaning, ...decoys], `order:${day}:${idiom.id}`);
};

/** Points for solving an idiom after `wrong` wrong guesses. */
export const pointsFor = (wrong: number, solved: boolean): number =>
  solved ? Math.max(0, MAX_POINTS - wrong) : 0;

export const emojiFor = (wrong: number, solved: boolean): string => {
  if (!solved) return '🟥';
  if (wrong === 0) return '🟩';
  if (wrong === 1) return '🟨';
  return '🟧';
};

/** Wrong guesses allowed before the answer is revealed. */
export const MAX_WRONG = OPTIONS_PER_IDIOM - 1;

/** Streak bookkeeping: `last` is the last puzzle day completed. */
export const nextStreak = (
  prev: { last: number; current: number; best: number },
  day: number
): { last: number; current: number; best: number } => {
  if (prev.last === day) return prev;
  const current = prev.last === day - 1 ? prev.current + 1 : 1;
  return { last: day, current, best: Math.max(prev.best, current) };
};
