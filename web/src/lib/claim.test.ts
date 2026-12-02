import { afterEach, describe, expect, it, vi } from 'vitest';
import { claimPost } from './claim';

describe('claimPost', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends a step with no body without a JSON content type', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await claimPost('abc', 'open');
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/claim/abc/open');
    expect(init.method).toBe('POST');
    expect(init.body).toBeUndefined();
    expect(init.headers).toBeUndefined();
  });

  it('sends a step with a body as JSON', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await claimPost('abc', 'verify', { pin: '1234' });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/claim/abc/verify');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(init.body).toBe('{"pin":"1234"}');
  });
});
