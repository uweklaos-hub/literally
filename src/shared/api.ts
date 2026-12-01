/** One idiom as the client sees it: hints are only filled in once earned. */
export type PublicIdiom = {
  id: string;
  literal: string;
  options: string[];
  /** Options the player already tried and got wrong. */
  wrong: string[];
  solved: boolean;
  failed: boolean;
  /** Hint 1, unlocked after the first wrong guess (or when finished). */
  language?: string;
  flag?: string;
  /** Hint 2, unlocked after the second wrong guess (or when finished). */
  original?: string;
  romanized?: string;
  /** Revealed when finished. */
  meaning?: string;
  equivalent?: string;
  author?: string;
};

export type LeaderEntry = { username: string; score: number };

export type Stats = {
  players: number;
  /** distribution[s] = number of players with s total points. */
  distribution: number[];
  average: number;
  top: LeaderEntry[];
  allTimeTop: LeaderEntry[];
  myRankToday?: number;
};

export type Streak = { current: number; best: number; played: number };

export type StateResponse = {
  type: 'state';
  day: number;
  username: string | null;
  idioms: PublicIdiom[];
  done: boolean;
  score: number;
  emoji: string;
  streak: Streak;
  stats: Stats | null;
  shared: boolean;
};

export type GuessRequest = { idiomId: string; option: string };

export type GuessResponse = StateResponse & { correct: boolean };

export type ShareResponse = { ok: boolean; message: string };

export type SubmitIdiomRequest = {
  literal: string;
  original: string;
  language: string;
  meaning: string;
  equivalent?: string;
};

export type ErrorResponse = { status: 'error'; message: string };
