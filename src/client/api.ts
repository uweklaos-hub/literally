import type {
  ErrorResponse,
  GuessResponse,
  ShareResponse,
  StateResponse,
  SubmitIdiomRequest,
} from '../shared/api';

const isError = (v: unknown): v is ErrorResponse =>
  typeof v === 'object' && v !== null && 'status' in v && v.status === 'error';

const messageOf = (v: unknown): string | undefined =>
  typeof v === 'object' && v !== null && 'message' in v && typeof v.message === 'string'
    ? v.message
    : undefined;

const call = async <T>(path: string, body?: unknown): Promise<T> => {
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data: unknown = await res.json();
  if (!res.ok || isError(data)) {
    throw new Error(messageOf(data) ?? `Request failed (${res.status})`);
  }
  // The server is typed with the same shared types.
  return data as T;
};

export const fetchState = () => call<StateResponse>('/api/state');
export const sendGuess = (idiomId: string, option: string) =>
  call<GuessResponse>('/api/guess', { idiomId, option });
export const shareResult = () => call<ShareResponse>('/api/share', {});
export const submitIdiom = (req: SubmitIdiomRequest) =>
  call<{ ok: boolean; message: string }>('/api/submit-idiom', req);
