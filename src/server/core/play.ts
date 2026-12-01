import type { Idiom } from '../../shared/idioms';
import { IDIOMS_PER_DAY, MAX_POINTS } from '../../shared/idioms';
import type { PublicIdiom, StateResponse } from '../../shared/api';
import {
  buildPool,
  emojiFor,
  idiomsForDay,
  MAX_WRONG,
  optionsFor,
  pointsFor,
} from '../../shared/game';
import {
  emptyProgress,
  getExtraIdioms,
  getProgress,
  getStats,
  getStreak,
  hasShared,
  recordFinish,
  saveProgress,
  type Progress,
} from './store';

export const MAX_DAY_SCORE = IDIOMS_PER_DAY * MAX_POINTS;

export const loadPuzzle = async (day: number): Promise<{ pool: Idiom[]; idioms: Idiom[] }> => {
  const pool = buildPool(await getExtraIdioms());
  return { pool, idioms: idiomsForDay(day, pool) };
};

export const toPublic = (idiom: Idiom, pool: readonly Idiom[], day: number, p: Progress): PublicIdiom => {
  const wrong = p.wrong[idiom.id] ?? [];
  const solved = p.solved[idiom.id] === true;
  const failed = p.failed[idiom.id] === true;
  const finished = solved || failed;
  const out: PublicIdiom = {
    id: idiom.id,
    literal: idiom.literal,
    options: optionsFor(idiom, pool, day),
    wrong,
    solved,
    failed,
  };
  if (finished || wrong.length >= 1) {
    out.language = idiom.language;
    out.flag = idiom.flag;
  }
  if (finished || wrong.length >= 2) {
    out.original = idiom.original;
    if (idiom.romanized) out.romanized = idiom.romanized;
  }
  if (finished) {
    out.meaning = idiom.meaning;
    if (idiom.equivalent) out.equivalent = idiom.equivalent;
    if (idiom.author) out.author = idiom.author;
  }
  return out;
};

export const scoreOf = (idioms: readonly Idiom[], p: Progress): number =>
  idioms.reduce(
    (sum, i) => sum + pointsFor((p.wrong[i.id] ?? []).length, p.solved[i.id] === true),
    0
  );

export const emojiOf = (idioms: readonly Idiom[], p: Progress): string =>
  idioms
    .map((i) =>
      p.solved[i.id] || p.failed[i.id]
        ? emojiFor((p.wrong[i.id] ?? []).length, p.solved[i.id] === true)
        : '⬜'
    )
    .join('');

export const buildState = async (day: number, user: string | null): Promise<StateResponse> => {
  const { pool, idioms } = await loadPuzzle(day);
  const p = user ? await getProgress(day, user) : emptyProgress();
  return {
    type: 'state',
    day,
    username: user,
    idioms: idioms.map((i) => toPublic(i, pool, day, p)),
    done: p.finished,
    score: scoreOf(idioms, p),
    emoji: emojiOf(idioms, p),
    streak: user ? await getStreak(user, day) : { current: 0, best: 0, played: 0 },
    stats: p.finished ? await getStats(day, user, MAX_DAY_SCORE) : null,
    shared: user ? await hasShared(day, user) : false,
  };
};

export type GuessOutcome = { correct: boolean } | { error: string };

/** Pure guess handling, separated from storage for tests. */
export const applyGuess = (
  idioms: readonly Idiom[],
  p: Progress,
  idiomId: string,
  option: string
): GuessOutcome => {
  const idiom = idioms.find((i) => i.id === idiomId);
  if (!idiom) return { error: 'Unknown idiom' };
  if (p.solved[idiomId] || p.failed[idiomId]) return { error: 'Already finished' };
  const tried = p.wrong[idiomId] ?? [];
  if (tried.includes(option)) return { error: 'Already tried' };
  if (option === idiom.meaning) {
    p.solved[idiomId] = true;
  } else {
    tried.push(option);
    p.wrong[idiomId] = tried;
    if (tried.length >= MAX_WRONG) p.failed[idiomId] = true;
  }
  p.finished = idioms.every((i) => p.solved[i.id] || p.failed[i.id]);
  p.score = scoreOf(idioms, p);
  return { correct: option === idiom.meaning };
};

export const guess = async (
  day: number,
  user: string,
  idiomId: string,
  option: string
): Promise<GuessOutcome> => {
  const { idioms } = await loadPuzzle(day);
  const p = await getProgress(day, user);
  const wasFinished = p.finished;
  const outcome = applyGuess(idioms, p, idiomId, option);
  if ('error' in outcome) return outcome;
  await saveProgress(day, user, p);
  if (p.finished && !wasFinished) await recordFinish(day, user, p.score);
  return outcome;
};
