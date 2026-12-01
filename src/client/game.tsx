import './index.css';

import { StrictMode, useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { showForm, showLoginPrompt, showToast } from '@devvit/web/client';
import type { PublicIdiom, StateResponse, Stats } from '../shared/api';
import { MAX_POINTS } from '../shared/idioms';
import { fetchState, sendGuess, shareResult, submitIdiom } from './api';
import { Countdown, Logo } from './ui';

const firstOpenIndex = (s: StateResponse): number => {
  const i = s.idioms.findIndex((x) => !x.solved && !x.failed);
  return i === -1 ? s.idioms.length : i;
};

const HintChip = ({ icon, label, value }: { icon: string; label: string; value?: string | undefined }) => (
  <div
    className={`flex-1 rounded-xl border px-3 py-2 text-left transition-all ${
      value
        ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40'
        : 'border-dashed border-stone-300 bg-stone-50 dark:border-stone-700 dark:bg-stone-900'
    }`}
  >
    <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
      {icon} {label}
    </div>
    <div className={`text-sm font-medium ${value ? 'text-stone-900 dark:text-stone-50' : 'text-stone-400'}`}>
      {value ?? 'Unlocks after a wrong guess'}
    </div>
  </div>
);

const IdiomCard = ({
  idiom,
  index,
  total,
  busy,
  onGuess,
  onNext,
  isLast,
}: {
  idiom: PublicIdiom;
  index: number;
  total: number;
  busy: boolean;
  onGuess: (option: string) => void;
  onNext: () => void;
  isLast: boolean;
}) => {
  const finished = idiom.solved || idiom.failed;
  const points = idiom.solved ? Math.max(0, MAX_POINTS - idiom.wrong.length) : 0;
  return (
    <div className="flex flex-col gap-4">
      <div className="text-xs font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
        Idiom {index + 1} of {total} · translated word for word
      </div>
      <blockquote className="font-serif text-[1.7rem] leading-tight text-stone-900 dark:text-stone-50 sm:text-4xl">
        “{idiom.literal.replace(/\.$/, '')}”
      </blockquote>
      <div className="flex gap-2">
        <HintChip
          icon={idiom.flag ?? '🌍'}
          label="Language"
          value={idiom.language}
        />
        <HintChip
          icon="✍️"
          label="Original"
          value={idiom.original ? `${idiom.original}${idiom.romanized ? ` (${idiom.romanized})` : ''}` : undefined}
        />
      </div>
      <div className="text-sm font-medium text-stone-600 dark:text-stone-300">
        {finished ? 'It really means…' : 'What does it really mean?'}
      </div>
      <div className="grid gap-2">
        {idiom.options.map((opt) => {
          const isWrong = idiom.wrong.includes(opt);
          const isRight = finished && opt === idiom.meaning;
          return (
            <button
              key={opt}
              disabled={busy || finished || isWrong}
              onClick={() => onGuess(opt)}
              className={`rounded-xl border-2 px-4 py-3 text-left text-[15px] font-medium transition-all ${
                isRight
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100'
                  : isWrong
                    ? 'border-rose-200 bg-rose-50 text-rose-400 line-through dark:border-rose-900 dark:bg-rose-950/30'
                    : finished
                      ? 'border-stone-200 text-stone-400 dark:border-stone-800'
                      : 'border-stone-200 bg-white text-stone-800 hover:border-orange-400 hover:bg-orange-50 active:scale-[0.99] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {isRight ? '✓ ' : isWrong ? '✗ ' : ''}
              {opt}
            </button>
          );
        })}
      </div>
      {finished && (
        <div className="animate-[pop_.25s_ease-out] rounded-2xl bg-stone-900 p-4 text-stone-50 dark:bg-stone-800">
          <div className="text-lg font-bold">
            {idiom.solved
              ? points === MAX_POINTS
                ? `Perfect! +${points}`
                : `Got it! +${points}`
              : 'Out of guesses'}
          </div>
          <div className="mt-1 text-sm text-stone-300">
            {idiom.flag} {idiom.language}: <span className="italic">{idiom.original}</span>
          </div>
          {idiom.equivalent && (
            <div className="mt-2 text-sm">
              In English you'd say: <span className="font-semibold text-amber-300">{idiom.equivalent}</span>
            </div>
          )}
          {idiom.author && <div className="mt-1 text-xs text-stone-400">Idiom suggested by u/{idiom.author}</div>}
          <button
            onClick={onNext}
            className="mt-3 w-full rounded-xl bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600"
          >
            {isLast ? 'See my results' : 'Next idiom →'}
          </button>
        </div>
      )}
    </div>
  );
};

const Distribution = ({ stats, myScore }: { stats: Stats; myScore: number }) => {
  const max = Math.max(1, ...stats.distribution);
  return (
    <div className="flex h-28 items-end gap-1.5">
      {stats.distribution.map((n, s) => (
        <div key={s} className="flex flex-1 flex-col items-center gap-1">
          <div className="text-[10px] text-stone-500">{n}</div>
          <div
            className={`w-full rounded-t ${s === myScore ? 'bg-orange-500' : 'bg-stone-300 dark:bg-stone-700'}`}
            style={{ height: `${Math.max(4, (n / max) * 72)}px` }}
          />
          <div className={`text-xs ${s === myScore ? 'font-bold text-orange-600' : 'text-stone-500'}`}>{s}</div>
        </div>
      ))}
    </div>
  );
};

const Results = ({
  state,
  onShared,
}: {
  state: StateResponse;
  onShared: () => void;
}) => {
  const [tab, setTab] = useState<'today' | 'all'>('today');
  const [sharing, setSharing] = useState(false);
  const stats = state.stats;
  const max = state.idioms.length * MAX_POINTS;
  const board = tab === 'today' ? (stats?.top ?? []) : (stats?.allTimeTop ?? []);

  const share = async () => {
    setSharing(true);
    try {
      const r = await shareResult();
      showToast(r.message);
      onShared();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not share');
    } finally {
      setSharing(false);
    }
  };

  const suggest = async () => {
    const res = await showForm({
      title: 'Suggest an idiom from your language',
      description: 'Approved idioms become future puzzles, credited to you.',
      fields: [
        { name: 'language', label: 'Language', type: 'string', required: true, placeholder: 'e.g. Portuguese' },
        { name: 'original', label: 'The idiom in its original language', type: 'string', required: true },
        { name: 'literal', label: 'Word-for-word English translation', type: 'string', required: true, placeholder: 'e.g. To pay the duck' },
        { name: 'meaning', label: 'What it actually means', type: 'string', required: true, placeholder: "e.g. To take the blame for something you didn't do" },
        { name: 'equivalent', label: 'Closest English idiom (optional)', type: 'string' },
      ],
      acceptLabel: 'Submit',
    });
    if (res.action !== 'SUBMITTED') return;
    const v = res.values;
    try {
      const r = await submitIdiom({
        language: String(v.language ?? ''),
        original: String(v.original ?? ''),
        literal: String(v.literal ?? ''),
        meaning: String(v.meaning ?? ''),
        equivalent: String(v.equivalent ?? ''),
      });
      showToast(r.message);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not submit');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 p-5 text-white shadow-lg">
        <div className="text-xs font-semibold uppercase tracking-widest opacity-80">Literally #{state.day}</div>
        <div className="mt-1 text-5xl font-black">
          {state.score}
          <span className="text-2xl font-semibold opacity-80">/{max}</span>
        </div>
        <div className="mt-1 text-3xl tracking-widest">{state.emoji}</div>
        <div className="mt-3 flex gap-4 text-sm">
          <div>🔥 Streak <b>{state.streak.current}</b></div>
          <div>🏆 Best <b>{state.streak.best}</b></div>
          <div>📅 Played <b>{state.streak.played}</b></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          disabled={state.shared || sharing}
          onClick={share}
          className="rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900"
        >
          {state.shared ? '✓ Result shared' : sharing ? 'Posting…' : '💬 Share my result'}
        </button>
        <button
          onClick={suggest}
          className="rounded-xl border-2 border-stone-900 py-3 text-sm font-semibold text-stone-900 dark:border-stone-100 dark:text-stone-100"
        >
          ➕ Suggest an idiom
        </button>
      </div>

      {stats && (
        <div className="rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
          <div className="mb-2 flex items-baseline justify-between">
            <div className="font-semibold text-stone-900 dark:text-stone-100">Today's players</div>
            <div className="text-sm text-stone-500">
              {stats.players} played · avg {stats.average}
              {stats.myRankToday ? ` · you're #${stats.myRankToday}` : ''}
            </div>
          </div>
          <Distribution stats={stats} myScore={state.score} />
        </div>
      )}

      {stats && (
        <div className="rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
          <div className="mb-3 flex gap-2">
            {(['today', 'all'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  tab === t ? 'bg-orange-500 text-white' : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'
                }`}
              >
                {t === 'today' ? 'Top today' : 'All-time'}
              </button>
            ))}
          </div>
          <ol className="flex flex-col gap-1">
            {board.length === 0 && <li className="text-sm text-stone-500">No scores yet.</li>}
            {board.map((e, i) => (
              <li
                key={e.username}
                className={`flex justify-between rounded-lg px-2 py-1 text-sm ${
                  e.username === state.username ? 'bg-orange-50 font-semibold dark:bg-orange-950/40' : ''
                }`}
              >
                <span className="text-stone-700 dark:text-stone-200">
                  {['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`} u/{e.username}
                </span>
                <span className="font-mono text-stone-900 dark:text-stone-50">{e.score}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="rounded-2xl bg-stone-100 p-4 dark:bg-stone-900">
        <div className="mb-2 text-sm font-semibold text-stone-700 dark:text-stone-200">Today's idioms</div>
        {state.idioms.map((i) => (
          <div key={i.id} className="border-t border-stone-200 py-2 text-sm first:border-0 dark:border-stone-800">
            <div className="text-stone-900 dark:text-stone-100">
              {i.flag} <span className="italic">“{i.literal.replace(/\.$/, '')}”</span>
            </div>
            <div className="text-stone-500">= {i.meaning}</div>
          </div>
        ))}
      </div>

      <div className="text-center text-sm text-stone-500">
        Next puzzle in <Countdown />
      </div>
    </div>
  );
};

export const App = () => {
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState(0);

  const load = useCallback(async () => {
    try {
      const s = await fetchState();
      setState(s);
      setView(firstOpenIndex(s));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load');
    }
  }, []);

  useEffect(() => {
    fetchState()
      .then((s) => {
        setState(s);
        setView(firstOpenIndex(s));
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load'));
  }, []);

  const current = useMemo(() => (state ? state.idioms[view] : undefined), [state, view]);

  const guess = async (option: string) => {
    if (!state || !current) return;
    if (!state.username) {
      showLoginPrompt();
      return;
    }
    setBusy(true);
    try {
      const s = await sendGuess(current.id, option);
      setState(s);
      if (!s.correct) {
        const after = s.idioms[view];
        if (after && !after.failed) showToast(after.wrong.length === 1 ? 'Nope! Language unlocked 🌍' : 'Nope! Original unlocked ✍️');
      }
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-full bg-[#fffaf3] dark:bg-stone-950">
      <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 pb-8 pt-4">
        <header className="flex items-center justify-between">
          <Logo />
          {state && (
            <div className="flex items-center gap-2 text-sm">
              {state.idioms.map((i, k) => (
                <span
                  key={i.id}
                  className={`h-2.5 w-2.5 rounded-full ${
                    i.solved ? 'bg-emerald-500' : i.failed ? 'bg-rose-500' : k === view ? 'bg-orange-500' : 'bg-stone-300 dark:bg-stone-700'
                  }`}
                />
              ))}
              {state.streak.current > 0 && <span className="ml-1 font-semibold text-orange-600">🔥{state.streak.current}</span>}
            </div>
          )}
        </header>

        {error && <div className="rounded-xl bg-rose-100 p-4 text-rose-800">{error}</div>}
        {!state && !error && <div className="py-20 text-center text-stone-500">Loading today's idioms…</div>}

        {state && !state.username && (
          <button
            onClick={() => showLoginPrompt()}
            className="rounded-xl bg-orange-100 p-3 text-sm text-orange-900"
          >
            Log in to save your score, streak and join the leaderboard →
          </button>
        )}

        {state && current && (
          <IdiomCard
            idiom={current}
            index={view}
            total={state.idioms.length}
            busy={busy}
            onGuess={guess}
            onNext={() => setView((v) => v + 1)}
            isLast={view === state.idioms.length - 1}
          />
        )}

        {state && !current && (state.done ? <Results state={state} onShared={load} /> : null)}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
