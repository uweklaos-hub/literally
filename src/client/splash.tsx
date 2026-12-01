import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import type { StateResponse } from '../shared/api';
import { fetchState } from './api';
import { Logo } from './ui';

export const Splash = () => {
  const [state, setState] = useState<StateResponse | null>(null);
  useEffect(() => {
    fetchState().then(setState).catch(() => setState(null));
  }, []);
  const teaser = state?.idioms[0]?.literal.replace(/\.$/, '');
  const players = state?.stats?.players;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#fffaf3] px-6 text-center dark:bg-stone-950">
      <Logo big />
      <div className="text-sm font-medium text-stone-600 dark:text-stone-300">
        {state ? `Daily #${state.day} · ` : ''}3 foreign idioms, translated word for word. What do they really mean?
      </div>
      {teaser && (
        <blockquote className="max-w-md font-serif text-2xl leading-snug text-stone-900 dark:text-stone-50">
          “{teaser}”
        </blockquote>
      )}
      <button
        className="rounded-full bg-orange-500 px-8 py-3 text-lg font-bold text-white shadow-md transition-transform hover:bg-orange-600 active:scale-95"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        {state?.done ? `See results · ${state.emoji}` : 'Play today’s idioms'}
      </button>
      <div className="text-xs text-stone-500">
        {state && state.streak.current > 0 ? `🔥 ${state.streak.current}-day streak · ` : ''}
        {players ? `${players} played today · ` : ''}New puzzle every day
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
