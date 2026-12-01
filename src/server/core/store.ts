import { redis } from '@devvit/web/server';
import type { Idiom } from '../../shared/idioms';
import type { LeaderEntry, Stats, Streak } from '../../shared/api';
import { nextStreak } from '../../shared/game';

export type Progress = {
  /** idiomId -> wrong options tried, in order */
  wrong: Record<string, string[]>;
  solved: Record<string, boolean>;
  failed: Record<string, boolean>;
  finished: boolean;
  score: number;
};

export const emptyProgress = (): Progress => ({
  wrong: {},
  solved: {},
  failed: {},
  finished: false,
  score: 0,
});

const parse = <T>(raw: string | undefined | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    const v: unknown = JSON.parse(raw);
    return v as T;
  } catch {
    return fallback;
  }
};

// ---------- community idioms ----------

export const getExtraIdioms = async (): Promise<Idiom[]> => {
  const ids = await redis.zRange('extra:ids', 0, -1);
  if (ids.length === 0) return [];
  const all = await redis.hGetAll('extra:data');
  return ids
    .map((e) => parse<Idiom | null>(all[e.member], null))
    .filter((i): i is Idiom => i !== null);
};

export const addPending = async (idiom: Idiom): Promise<void> => {
  await redis.hSet('ugc:data', { [idiom.id]: JSON.stringify(idiom) });
  await redis.zAdd('ugc:queue', { member: idiom.id, score: Date.now() });
};

export const nextPending = async (): Promise<{ idiom: Idiom; remaining: number } | null> => {
  const first = await redis.zRange('ugc:queue', 0, 0);
  const head = first[0];
  if (!head) return null;
  const raw = await redis.hGet('ugc:data', head.member);
  const idiom = parse<Idiom | null>(raw, null);
  const remaining = await redis.zCard('ugc:queue');
  if (!idiom) {
    await redis.zRem('ugc:queue', [head.member]);
    return nextPending();
  }
  return { idiom, remaining };
};

export const resolvePending = async (id: string, approve: boolean): Promise<Idiom | null> => {
  const raw = await redis.hGet('ugc:data', id);
  const idiom = parse<Idiom | null>(raw, null);
  await redis.zRem('ugc:queue', [id]);
  await redis.hDel('ugc:data', [id]);
  if (approve && idiom) {
    await redis.hSet('extra:data', { [id]: JSON.stringify(idiom) });
    await redis.zAdd('extra:ids', { member: id, score: Date.now() });
  }
  return idiom;
};

// ---------- player progress ----------

export const getProgress = async (day: number, user: string): Promise<Progress> =>
  parse(await redis.hGet(`prog:${day}`, user), emptyProgress());

export const saveProgress = async (day: number, user: string, p: Progress): Promise<void> => {
  await redis.hSet(`prog:${day}`, { [user]: JSON.stringify(p) });
};

type StoredStreak = { last: number; current: number; best: number; played: number };

export const getStreak = async (user: string, day: number): Promise<Streak> => {
  const s = parse<StoredStreak>(await redis.hGet('streak', user), {
    last: 0,
    current: 0,
    best: 0,
    played: 0,
  });
  // A streak is broken if the player skipped yesterday's puzzle.
  const current = s.last >= day - 1 ? s.current : 0;
  return { current, best: s.best, played: s.played };
};

/** Records a finished puzzle: leaderboards, distribution, streak. */
export const recordFinish = async (day: number, user: string, score: number): Promise<void> => {
  await redis.zAdd(`lb:${day}`, { member: user, score });
  await redis.zIncrBy('lb:all', user, score);
  await redis.hIncrBy(`dist:${day}`, String(score), 1);
  const prev = parse<StoredStreak>(await redis.hGet('streak', user), {
    last: 0,
    current: 0,
    best: 0,
    played: 0,
  });
  const next = nextStreak(prev, day);
  await redis.hSet('streak', {
    [user]: JSON.stringify({ ...next, played: prev.played + (prev.last === day ? 0 : 1) }),
  });
};

const top = async (key: string, n: number): Promise<LeaderEntry[]> => {
  const rows = await redis.zRange(key, 0, n - 1, { by: 'rank', reverse: true });
  return rows.map((r) => ({ username: r.member, score: r.score }));
};

export const getStats = async (day: number, user: string | null, maxScore: number): Promise<Stats> => {
  const dist = await redis.hGetAll(`dist:${day}`);
  const distribution: number[] = [];
  let players = 0;
  let total = 0;
  for (let s = 0; s <= maxScore; s++) {
    const n = Number(dist[String(s)] ?? 0);
    distribution.push(n);
    players += n;
    total += n * s;
  }
  const stats: Stats = {
    players,
    distribution,
    average: players ? Math.round((total / players) * 10) / 10 : 0,
    top: await top(`lb:${day}`, 10),
    allTimeTop: await top('lb:all', 10),
  };
  if (user) {
    const rank = await redis.zRank(`lb:${day}`, user);
    if (rank !== undefined) {
      const count = await redis.zCard(`lb:${day}`);
      stats.myRankToday = count - rank;
    }
  }
  return stats;
};

export const markShared = async (day: number, user: string): Promise<void> => {
  await redis.hSet(`shared:${day}`, { [user]: '1' });
};

export const hasShared = async (day: number, user: string): Promise<boolean> =>
  (await redis.hGet(`shared:${day}`, user)) === '1';

// ---------- daily posts ----------

export const recordDayPost = async (day: number, postId: string): Promise<void> => {
  await redis.hSet('days', { [String(day)]: postId });
};

export const getDayPost = async (day: number): Promise<string | undefined> =>
  redis.hGet('days', String(day));
