// In-memory stand-ins for @devvit/web/server, used by local tests and the preview harness.
type Z = Map<string, number>;
const kv = new Map<string, Map<string, string>>();
const zs = new Map<string, Z>();
const h = (k: string) => { let m = kv.get(k); if (!m) { m = new Map(); kv.set(k, m); } return m; };
const z = (k: string) => { let m = zs.get(k); if (!m) { m = new Map(); zs.set(k, m); } return m; };
const sorted = (k: string) => [...z(k).entries()].map(([member, score]) => ({ member, score })).sort((a, b) => a.score - b.score || a.member.localeCompare(b.member));

export const redis = {
  async hGet(k: string, f: string) { return h(k).get(f); },
  async hSet(k: string, fv: Record<string, string>) { for (const [f, v] of Object.entries(fv)) h(k).set(f, v); return Object.keys(fv).length; },
  async hGetAll(k: string) { return Object.fromEntries(h(k)); },
  async hDel(k: string, fs: string[]) { let n = 0; for (const f of fs) if (h(k).delete(f)) n++; return n; },
  async hIncrBy(k: string, f: string, v: number) { const n = Number(h(k).get(f) ?? 0) + v; h(k).set(f, String(n)); return n; },
  async zAdd(k: string, ...ms: { member: string; score: number }[]) { for (const m of ms) z(k).set(m.member, m.score); return ms.length; },
  async zIncrBy(k: string, m: string, v: number) { const n = (z(k).get(m) ?? 0) + v; z(k).set(m, n); return n; },
  async zCard(k: string) { return z(k).size; },
  async zRem(k: string, ms: string[]) { let n = 0; for (const m of ms) if (z(k).delete(m)) n++; return n; },
  async zRank(k: string, m: string) { const i = sorted(k).findIndex((e) => e.member === m); return i === -1 ? undefined : i; },
  async zRange(k: string, start: number, stop: number, opts?: { reverse?: boolean }) {
    let arr = sorted(k); if (opts?.reverse) arr = arr.reverse();
    const end = stop < 0 ? arr.length + stop + 1 : stop + 1; return arr.slice(start, end);
  },
  _reset() { kv.clear(); zs.clear(); },
};

export const state = { failUser: false, user: 'tester' as string | null, comments: [] as { id: string; text: string; runAs?: string }[], posts: [] as unknown[] };
export const context: { postId: string; subredditName: string; postData: Record<string, unknown> | undefined } = { postId: 't3_demo', subredditName: 'LiterallyGame', postData: { day: 1 } };
export const reddit = {
  async getCurrentUsername() { return state.user ?? undefined; },
  async submitComment(o: { id: string; text: string; runAs?: string }) { if (state.failUser && o.runAs === 'USER') throw new Error('not approved'); state.comments.push(o); return { id: 't1_x' }; },
  async submitCustomPost(o: unknown) { state.posts.push(o); return { id: `t3_p${state.posts.length}` }; },
};
export const createServer = () => { throw new Error('not in tests'); };
export const getServerPort = () => 0;
