import { Hono } from 'hono';
import { createDailyPost } from '../core/post';

export const scheduler = new Hono();

/** Runs every day at 00:05 UTC and posts the new puzzle. */
scheduler.post('/daily-post', async (c) => {
  try {
    const post = await createDailyPost();
    console.log(`daily-post: #${post.day} ${post.created ? 'created' : 'already existed'} (${post.id})`);
    return c.json({ status: 'ok' }, 200);
  } catch (error) {
    console.error('daily-post failed', error);
    return c.json({ status: 'error' }, 500);
  }
});
