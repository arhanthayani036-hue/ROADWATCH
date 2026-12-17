import { useCallback, useEffect, useState } from 'react';
import { get, set } from 'idb-keyval';
import type { CreateIssueInput } from '../types/civic';

const OFFLINE_QUEUE_KEY = 'roadwatch_offline_issue_drafts_v1';

export interface QueuedIssueDraft {
  id: string;
  input: CreateIssueInput;
  queuedAt: string;
}

export function useOfflineQueue() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [queue, setQueue] = useState<QueuedIssueDraft[]>([]);

  const loadQueue = useCallback(async () => {
    try {
      const items = (await get<QueuedIssueDraft[]>(OFFLINE_QUEUE_KEY)) ?? [];
      setQueue(items);
    } catch {
      setQueue([]);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [loadQueue]);

  const enqueueDraft = useCallback(
    async (input: CreateIssueInput) => {
      const item: QueuedIssueDraft = {
        id: `DRAFT-${Date.now()}`,
        input,
        queuedAt: new Date().toISOString(),
      };
      const next = [...queue, item];
      await set(OFFLINE_QUEUE_KEY, next);
      setQueue(next);
      return item;
    },
    [queue]
  );

  const clearDrafts = useCallback(async () => {
    await set(OFFLINE_QUEUE_KEY, []);
    setQueue([]);
  }, []);

  const removeDraft = useCallback(
    async (id: string) => {
      const next = queue.filter((d) => d.id !== id);
      await set(OFFLINE_QUEUE_KEY, next);
      setQueue(next);
    },
    [queue]
  );

  return { isOnline, queue, enqueueDraft, clearDrafts, removeDraft };
}
