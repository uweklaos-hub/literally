import { useEffect, useState } from 'react';

export const Logo = ({ big = false }: { big?: boolean }) => (
  <div className={`font-serif font-black tracking-tight text-stone-900 dark:text-stone-50 ${big ? 'text-5xl' : 'text-2xl'}`}>
    <span className="text-orange-500">“</span>Literally<span className="text-orange-500">”</span>
  </div>
);

const untilMidnightUtc = (): string => {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 5);
  const s = Math.max(0, Math.floor((next - now.getTime()) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${String(m).padStart(2, '0')}m ${String(sec).padStart(2, '0')}s`;
};

export const Countdown = () => {
  const [t, setT] = useState(untilMidnightUtc());
  useEffect(() => {
    const id = setInterval(() => setT(untilMidnightUtc()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="font-mono font-semibold text-stone-700 dark:text-stone-300">{t}</span>;
};
