import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Hono } from 'hono';
import { api } from '../src/server/routes/api';
import { menu } from '../src/server/routes/menu';
import { forms } from '../src/server/routes/forms';
import { scheduler } from '../src/server/routes/scheduler';
import { redis, state, context } from './mocks/server';
import type { StateResponse, GuessResponse } from '../src/shared/api';

const app = new Hono();
app.route('/api', api);
app.route('/internal/menu', menu);
app.route('/internal/form', forms);
app.route('/internal/scheduler', scheduler);
const get = async (p: string) => (await app.request(p)).json();
const post = async (p: string, b: unknown) => { const r = await app.request(p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); return { status: r.status, body: await r.json() }; };

test('full day: play, hints, finish, leaderboard, share, streak', async () => {
  redis._reset(); state.user = 'alice'; context.postData = { day: 1 };
  const s0 = (await get('/api/state')) as StateResponse;
  assert.equal(s0.day, 1);
  assert.equal(s0.idioms.length, 3);
  const i0 = s0.idioms[0]!;
  assert.equal(i0.language, undefined, 'language hidden before a wrong guess');
  assert.equal(i0.meaning, undefined, 'answer never sent before finishing');
  // Find the answer by trying options (server tells us correctness).
  let solvedState: GuessResponse | undefined;
  for (const opt of i0.options) {
    const r = await post('/api/guess', { idiomId: i0.id, option: opt });
    const g = r.body as GuessResponse;
    if (g.correct) { solvedState = g; break; }
    assert.ok(g.idioms[0]!.language, 'language unlocked after a wrong guess');
  }
  assert.ok(solvedState?.idioms[0]!.meaning);
  // solve the other two by brute force too
  for (const k of [1, 2]) {
    const cur = ((await get('/api/state')) as StateResponse).idioms[k]!;
    for (const opt of cur.options) { const g = (await post('/api/guess', { idiomId: cur.id, option: opt })).body as GuessResponse; if (g.correct || g.idioms[k]!.failed) break; }
  }
  const done = (await get('/api/state')) as StateResponse;
  assert.equal(done.done, true);
  assert.equal(done.stats?.players, 1);
  assert.equal(done.stats?.top[0]?.username, 'alice');
  assert.equal(done.streak.current, 1);
  const sh = await post('/api/share', {});
  assert.equal(sh.status, 200);
  assert.match(state.comments[0]!.text, /Literally #1: .* \d\/9/);
  assert.equal(state.comments[0]!.runAs, 'USER');
  assert.equal((await post('/api/share', {})).status, 400, 'only once per day');
  // a second player shows up in stats
  state.user = 'bob';
  const b = (await get('/api/state')) as StateResponse;
  assert.equal(b.done, false);
  assert.equal(b.stats, null, 'no spoilers before finishing');
});

test('anonymous users cannot guess', async () => {
  redis._reset(); state.user = null;
  const s = (await get('/api/state')) as StateResponse;
  const r = await post('/api/guess', { idiomId: s.idioms[0]!.id, option: s.idioms[0]!.options[0] });
  assert.equal(r.status, 401);
});

test('community idioms: submit, review, approve, enter the pool', async () => {
  redis._reset(); state.user = 'carol';
  const r = await post('/api/submit-idiom', { language: 'Estonian', original: 'Kass on kuu peal', literal: 'The cat is on the moon', meaning: 'Something test-only', equivalent: '' });
  assert.equal(r.status, 200);
  const review = (await post('/internal/menu/review', {})).body as { showForm: { form: { fields: { defaultValue: string }[] } } };
  const id = review.showForm.form.fields[0]!.defaultValue;
  assert.match(id, /^ugc-/);
  const res = (await post('/internal/form/review-submit', { id, decision: ['approve'] })).body as { showToast: string };
  assert.match(res.showToast, /Approved/);
  const empty = (await post('/internal/menu/review', {})).body as { showToast: string };
  assert.match(empty.showToast, /No idioms/);
  const extra = await redis.hGetAll('extra:data');
  const saved = JSON.parse(Object.values(extra)[0]!);
  assert.equal(saved.flag, '🇪🇪');
  assert.equal(saved.author, 'carol');
});

test('daily scheduler posts once per day', async () => {
  redis._reset(); state.posts.length = 0;
  await post('/internal/scheduler/daily-post', {});
  await post('/internal/scheduler/daily-post', {});
  assert.equal(state.posts.length, 1);
});

test('share falls back to the app account when posting as the user is not allowed', async () => {
  redis._reset(); state.user = 'dave'; state.failUser = true; state.comments.length = 0; context.postData = { day: 3 };
  const s = (await get('/api/state')) as StateResponse;
  for (const [k, i] of s.idioms.entries()) {
    for (const opt of i.options) { const g = (await post('/api/guess', { idiomId: i.id, option: opt })).body as GuessResponse; if (g.correct || g.idioms[k]!.failed) break; }
  }
  const r = await post('/api/share', {});
  assert.equal(r.status, 200);
  assert.equal(state.comments[0]!.runAs, 'APP');
  assert.match(state.comments[0]!.text, /^u\/dave · Literally #3/);
  state.failUser = false;
});
