import { context, reddit } from '@devvit/web/server';
import { dayNumberFor } from '../../shared/game';
import { getDayPost, recordDayPost } from './store';

export const titleFor = (day: number): string =>
  `Literally #${day}: three foreign idioms, translated word for word. Can you guess what they mean?`;

/** Creates the post for a puzzle day (idempotent per day unless forced). */
export const createDailyPost = async (opts: { day?: number; force?: boolean } = {}) => {
  const day = opts.day ?? dayNumberFor(Date.now());
  if (!opts.force) {
    const existing = await getDayPost(day);
    if (existing) return { id: existing, day, created: false };
  }
  const post = await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: titleFor(day),
    postData: { day },
    textFallback: {
      text: `Literally #${day} is an interactive daily idiom game. Open it on the Reddit app or new Reddit to play.`,
    },
  });
  await recordDayPost(day, post.id);
  return { id: post.id, day, created: true };
};
