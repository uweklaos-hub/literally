import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type {
  ErrorResponse,
  GuessRequest,
  GuessResponse,
  ShareResponse,
  StateResponse,
  SubmitIdiomRequest,
} from '../../shared/api';
import { dayNumberFor } from '../../shared/game';
import { buildState, guess } from '../core/play';
import { addPending, markShared } from '../core/store';
import { flagFor } from '../core/flags';

export const api = new Hono();

const currentDay = (): number => {
  const d = context.postData?.['day'];
  return typeof d === 'number' && d > 0 ? d : dayNumberFor(Date.now());
};

const currentUser = async (): Promise<string | null> =>
  (await reddit.getCurrentUsername()) ?? null;

const fail = (message: string) => ({ status: 'error', message }) satisfies ErrorResponse;

api.get('/state', async (c) => {
  try {
    const state = await buildState(currentDay(), await currentUser());
    return c.json<StateResponse>(state);
  } catch (error) {
    console.error('state failed', error);
    return c.json(fail('Could not load the puzzle'), 500);
  }
});

api.post('/guess', async (c) => {
  const user = await currentUser();
  if (!user) return c.json(fail('Log in to play'), 401);
  const body = await c.req.json<Partial<GuessRequest>>();
  if (typeof body.idiomId !== 'string' || typeof body.option !== 'string') {
    return c.json(fail('Bad request'), 400);
  }
  const day = currentDay();
  const outcome = await guess(day, user, body.idiomId, body.option);
  if ('error' in outcome) return c.json(fail(outcome.error), 400);
  const state = await buildState(day, user);
  return c.json<GuessResponse>({ ...state, correct: outcome.correct });
});

api.post('/share', async (c) => {
  const user = await currentUser();
  const { postId } = context;
  if (!user || !postId) return c.json<ShareResponse>({ ok: false, message: 'Log in to share' }, 401);
  const day = currentDay();
  const state = await buildState(day, user);
  if (!state.done) return c.json<ShareResponse>({ ok: false, message: 'Finish the puzzle first' }, 400);
  if (state.shared) return c.json<ShareResponse>({ ok: false, message: 'Already shared today' }, 400);
  const streak = state.streak.current > 1 ? ` · 🔥 ${state.streak.current}-day streak` : '';
  const text = [
    `Literally #${day}: ${state.emoji} ${state.score}/${state.idioms.length * 3}${streak}`,
    '',
    'Spoiler-free result. Favourite idiom today? 👇',
  ].join('\n');
  try {
    await reddit.submitComment({ id: postId, text, runAs: 'USER' });
  } catch (error) {
    // Posting as the user needs Reddit's approval for the app; until then the app posts on their behalf.
    console.error('share as user failed, falling back to app account', error);
    try {
      await reddit.submitComment({ id: postId, text: `u/${user} · ${text}`, runAs: 'APP' });
    } catch (error2) {
      console.error('share failed', error2);
      return c.json<ShareResponse>({ ok: false, message: 'Could not post the comment' }, 500);
    }
  }
  await markShared(day, user);
  return c.json<ShareResponse>({ ok: true, message: 'Result posted as a comment' });
});

const clean = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '';

api.post('/submit-idiom', async (c) => {
  const user = await currentUser();
  if (!user) return c.json(fail('Log in to submit an idiom'), 401);
  const body = await c.req.json<Partial<SubmitIdiomRequest>>();
  const literal = clean(body.literal, 140);
  const original = clean(body.original, 140);
  const language = clean(body.language, 40);
  const meaning = clean(body.meaning, 120);
  const equivalent = clean(body.equivalent, 120);
  if (!literal || !original || !language || !meaning) {
    return c.json(fail('Please fill in all required fields'), 400);
  }
  const id = `ugc-${Date.now().toString(36)}-${user.toLowerCase()}`;
  await addPending({
    id,
    literal,
    original,
    language,
    flag: flagFor(language),
    meaning,
    ...(equivalent ? { equivalent } : {}),
    author: user,
  });
  return c.json({ ok: true, message: 'Thanks! The moderators will review your idiom.' });
});
