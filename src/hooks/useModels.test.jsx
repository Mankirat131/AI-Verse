import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useModels from './useModels';
import { fetchModels } from '../services/modelsApi';

vi.mock('../services/modelsApi', () => ({ fetchModels: vi.fn() }));

const sampleModels = [{ id: 'org/model', name: 'model' }];

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useModels', () => {
  it('loads models and exposes the success state', async () => {
    fetchModels.mockResolvedValue(sampleModels);
    const { result } = renderHook(() => useModels({ search: '', task: '', sort: 'trendingScore' }));

    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.models).toEqual(sampleModels);
    expect(result.current.error).toBe('');
    expect(fetchModels).toHaveBeenCalledWith(expect.objectContaining({ search: '', task: '', sort: 'trendingScore', signal: expect.any(AbortSignal) }));
  });

  it('exposes the empty state when the API returns no models', async () => {
    fetchModels.mockResolvedValue([]);
    const { result } = renderHook(() => useModels({ search: '', task: '', sort: 'trendingScore' }));
    await waitFor(() => expect(result.current.status).toBe('empty'));
    expect(result.current.models).toEqual([]);
  });

  it('exposes the error state when the request fails', async () => {
    fetchModels.mockRejectedValue(new Error('Service unavailable'));
    const { result } = renderHook(() => useModels({ search: '', task: '', sort: 'trendingScore' }));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBe('Service unavailable');
    expect(result.current.models).toEqual([]);
  });

  it('retries the request when retry is called', async () => {
    fetchModels.mockRejectedValueOnce(new Error('Temporary error')).mockResolvedValueOnce(sampleModels);
    const { result } = renderHook(() => useModels({ search: '', task: '', sort: 'trendingScore' }));
    await waitFor(() => expect(result.current.status).toBe('error'));

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(fetchModels).toHaveBeenCalledTimes(2);
  });

  it('aborts the previous request when query parameters change', async () => {
    let firstSignal;
    fetchModels.mockImplementation(({ signal }) => {
      if (!firstSignal) firstSignal = signal;
      return new Promise(() => {});
    });
    const { rerender } = renderHook(({ search }) => useModels({ search, task: '', sort: 'trendingScore' }), {
      initialProps: { search: 'first' },
    });

    rerender({ search: 'second' });
    expect(firstSignal.aborted).toBe(true);
    expect(fetchModels).toHaveBeenCalledTimes(2);
  });
});
