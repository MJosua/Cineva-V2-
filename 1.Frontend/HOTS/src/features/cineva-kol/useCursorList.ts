import { useCallback, useEffect, useRef, useState } from 'react';

export interface CursorPage<T> { items: T[]; nextCursor: string | null }
/**
 * Cursor-paginated list with loading, error, retry and "load more". `fetchPage` must be stable per filter set
 * (wrap it in useCallback); changing it restarts the list and cancels the request in flight.
 */
export function useCursorList<T>(fetchPage: (cursor: string | null, signal: AbortSignal) => Promise<CursorPage<T>>) {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);

  const load = useCallback(async (from: string | null) => {
    controller.current?.abort();
    const current = controller.current = new AbortController();
    if (from) setMore(true); else setState('loading');
    try {
      const page = await fetchPage(from, current.signal);
      if (current.signal.aborted) return;
      setItems(previous => (from ? [...previous, ...page.items] : page.items));
      setCursor(page.nextCursor);
      setState('ready');
      setError('');
    } catch (cause) {
      if (current.signal.aborted) return;
      setError(cause instanceof Error ? cause.message : 'Gagal memuat data.');
      setState('error');
    } finally {
      if (!current.signal.aborted) setMore(false);
    }
  }, [fetchPage]);

  useEffect(() => { void load(null); return () => controller.current?.abort(); }, [load]);
  return { items, state, error, loadingMore: more, hasMore: cursor !== null, loadMore: () => cursor && void load(cursor), reload: () => void load(null) };
}
