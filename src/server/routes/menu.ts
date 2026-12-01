import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createDailyPost } from '../core/post';
import { nextPending } from '../core/store';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createDailyPost({ force: true });
    return c.json<UiResponse>(
      { navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}` },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to create post' }, 400);
  }
});

menu.post('/review', async (c) => {
  const next = await nextPending();
  if (!next) return c.json<UiResponse>({ showToast: 'No idioms waiting for review 🎉' }, 200);
  const { idiom, remaining } = next;
  return c.json<UiResponse>(
    {
      showForm: {
        name: 'reviewForm',
        form: {
          title: `Review idiom (${remaining} waiting)`,
          description: [
            `${idiom.flag} ${idiom.language} · by u/${idiom.author ?? 'unknown'}`,
            `Original: ${idiom.original}`,
            `Literal: ${idiom.literal}`,
            `Meaning: ${idiom.meaning}`,
            idiom.equivalent ? `English equivalent: ${idiom.equivalent}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
          fields: [
            { name: 'id', label: 'Idiom ID', type: 'string', defaultValue: idiom.id, disabled: true },
            {
              name: 'decision',
              label: 'Decision',
              type: 'select',
              options: [
                { label: 'Approve: add to the puzzle pool', value: 'approve' },
                { label: 'Reject', value: 'reject' },
              ],
              defaultValue: ['approve'],
              required: true,
            },
          ],
          acceptLabel: 'Save',
        },
      },
    },
    200
  );
});
