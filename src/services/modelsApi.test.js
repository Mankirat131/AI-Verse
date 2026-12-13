import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchModels } from './modelsApi';

const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = vi.fn();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe('fetchModels', () => {
  it('sends the expected query and normalizes model records', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => [{ id: 'openai/gpt-test', pipeline_tag: 'text-generation', downloads: 120, likes: 8, tags: ['text'] }],
    });

    const result = await fetchModels({ search: '  gpt  ', task: 'text-generation', limit: 5 });
    const [url, options] = globalThis.fetch.mock.calls[0];

    expect(url).toContain('search=gpt');
    expect(url).toContain('filter=text-generation');
    expect(url).toContain('limit=5');
    expect(options.headers.Accept).toBe('application/json');
    expect(result[0]).toMatchObject({
      id: 'openai/gpt-test', name: 'gpt-test', author: 'openai',
      task: 'text-generation', downloads: 120, likes: 8, tags: ['text'],
      url: 'https://huggingface.co/openai/gpt-test',
    });
  });

  it('returns an empty array when the API returns no records', async () => {
    globalThis.fetch.mockResolvedValue({ ok: true, json: async () => [] });
    await expect(fetchModels()).resolves.toEqual([]);
  });

  it.each([404, 429, 503])('reports a useful message for HTTP %i', async (status) => {
    globalThis.fetch.mockResolvedValue({ ok: false, status });
    await expect(fetchModels()).rejects.toThrow(
      status === 429 ? /Too many requests/ : status === 503 ? /having trouble/ : /endpoint wasn't found/
    );
  });

  it('rejects malformed API payloads', async () => {
    globalThis.fetch.mockResolvedValue({ ok: true, json: async () => ({ items: [] }) });
    await expect(fetchModels()).rejects.toThrow(/unexpected format/i);
  });

  it('converts network failures into a readable error', async () => {
    globalThis.fetch.mockRejectedValue(new TypeError('offline'));
    await expect(fetchModels()).rejects.toThrow(/Check your internet connection/);
  });

  it('preserves AbortError so callers can cancel requests', async () => {
    const error = new Error('aborted');
    error.name = 'AbortError';
    globalThis.fetch.mockRejectedValue(error);
    await expect(fetchModels()).rejects.toMatchObject({ name: 'AbortError' });
  });
});
