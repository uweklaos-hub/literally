import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { api } from '../src/server/routes/api';
import { state, context } from './mocks/server';

const root = join(process.cwd(), 'dist-preview');
const app = new Hono();
app.use('*', async (c, next) => {
  const u = c.req.query('user');
  if (u !== undefined) state.user = u === 'anon' ? null : u;
  const d = c.req.query('day');
  if (d) context.postData = { day: Number(d) };
  await next();
});
app.route('/api', api);
app.get('*', (c) => {
  const p = join(root, c.req.path === '/' ? 'splash.html' : c.req.path);
  if (!existsSync(p)) return c.text('not found', 404);
  const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
  return c.body(readFileSync(p), 200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' });
});
serve({ fetch: app.fetch, port: 5199 });
console.log('preview on http://localhost:5199');
