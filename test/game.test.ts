import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDIOMS } from '../src/shared/idioms';
import { buildPool, dayNumberFor, emojiFor, idiomsForDay, nextStreak, optionsFor, pointsFor } from '../src/shared/game';
import { applyGuess } from '../src/server/core/play';
import { emptyProgress } from '../src/server/core/store';

test('idiom data is complete and unique', () => {
  const ids = new Set(IDIOMS.map((i) => i.id));
  assert.equal(ids.size, IDIOMS.length);
  const meanings = new Set(IDIOMS.map((i) => i.meaning));
  assert.equal(meanings.size, IDIOMS.length, 'meanings must be unique so decoys never collide');
  for (const i of IDIOMS) for (const f of ['literal', 'original', 'language', 'flag', 'meaning'] as const) assert.ok(i[f], `${i.id}.${f}`);
});

test('day numbers start at 1 on launch day (UTC)', () => {
  assert.equal(dayNumberFor(Date.UTC(2026, 11, 1, 0, 0)), 1);
  assert.equal(dayNumberFor(Date.UTC(2026, 11, 1, 23, 59)), 1);
  assert.equal(dayNumberFor(Date.UTC(2026, 11, 2, 0, 1)), 2);
  assert.equal(dayNumberFor(Date.UTC(2026, 10, 1)), 1);
});

test('each day gets 3 different idioms and the pool cycles', () => {
  const pool = buildPool([]);
  const d1 = idiomsForDay(1, pool).map((i) => i.id);
  const d2 = idiomsForDay(2, pool).map((i) => i.id);
  assert.equal(new Set([...d1, ...d2]).size, 6);
  const cycle = pool.length / 3;
  assert.deepEqual(idiomsForDay(1 + cycle, pool).map((i) => i.id), d1);
});

test('options: 4 unique, include the answer, stable for every player', () => {
  const pool = buildPool([]);
  for (const idiom of pool) {
    const o = optionsFor(idiom, pool, 7);
    assert.equal(o.length, 4);
    assert.equal(new Set(o).size, 4);
    assert.ok(o.includes(idiom.meaning));
    assert.deepEqual(optionsFor(idiom, pool, 7), o);
  }
});

test('scoring and emoji', () => {
  assert.equal(pointsFor(0, true), 3);
  assert.equal(pointsFor(2, true), 1);
  assert.equal(pointsFor(3, false), 0);
  assert.equal(emojiFor(0, true), '🟩');
  assert.equal(emojiFor(1, true), '🟨');
  assert.equal(emojiFor(3, false), '🟥');
});

test('guessing: wrong guesses, failure after 3 wrong, finish', () => {
  const pool = buildPool([]);
  const idioms = idiomsForDay(1, pool);
  const p = emptyProgress();
  const [a, b, c] = idioms;
  assert.ok(a && b && c);
  const wrongs = optionsFor(a, pool, 1).filter((o) => o !== a.meaning);
  assert.deepEqual(applyGuess(idioms, p, a.id, wrongs[0]!), { correct: false });
  assert.deepEqual(applyGuess(idioms, p, a.id, wrongs[0]!), { error: 'Already tried' });
  assert.deepEqual(applyGuess(idioms, p, a.id, a.meaning), { correct: true });
  assert.deepEqual(applyGuess(idioms, p, a.id, a.meaning), { error: 'Already finished' });
  for (const w of optionsFor(b, pool, 1).filter((o) => o !== b.meaning)) applyGuess(idioms, p, b.id, w);
  assert.equal(p.failed[b.id], true);
  assert.equal(p.finished, false);
  applyGuess(idioms, p, c.id, c.meaning);
  assert.equal(p.finished, true);
  assert.equal(p.score, 2 + 0 + 3);
});

test('streaks', () => {
  let s = { last: 0, current: 0, best: 0 };
  s = nextStreak(s, 1); s = nextStreak(s, 2); s = nextStreak(s, 2);
  assert.deepEqual(s, { last: 2, current: 2, best: 2 });
  s = nextStreak(s, 5);
  assert.deepEqual(s, { last: 5, current: 1, best: 2 });
});
