import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { resolvePending } from '../core/store';

type ReviewValues = { id?: string; decision?: string[] };

export const forms = new Hono();

forms.post('/review-submit', async (c) => {
  const { id, decision } = await c.req.json<ReviewValues>();
  if (!id) return c.json<UiResponse>({ showToast: 'Nothing to review' }, 200);
  const approve = decision?.[0] === 'approve';
  const idiom = await resolvePending(id, approve);
  return c.json<UiResponse>(
    {
      showToast: idiom
        ? `${approve ? 'Approved' : 'Rejected'}: ${idiom.literal}`
        : 'Idiom not found',
    },
    200
  );
});
