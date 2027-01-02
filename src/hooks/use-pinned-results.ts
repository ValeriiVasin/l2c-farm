import { useEffect, useState } from 'react';
import type { SessionInput } from '../calculations/session';

export interface PinnedResult extends SessionInput {
  timestamp: number;
  character?: string;
  comment?: string;
}

// Keep the original key and persisted shape so records from the previous UI remain usable.
const pinnedResultsLocalStorageKey = 'pinnedResults';

function readPinnedResults(): PinnedResult[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(pinnedResultsLocalStorageKey) ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is PinnedResult =>
        item &&
        typeof item.timestamp === 'number' &&
        Number.isFinite(item.timestamp) &&
        typeof item.exp === 'string' &&
        typeof item.adena === 'string' &&
        typeof item.time === 'string',
    );
  } catch {
    return [];
  }
}

export function usePinnedResults() {
  const [items, setItems] = useState(readPinnedResults);
  const [storageFailed, setStorageFailed] = useState(false);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === pinnedResultsLocalStorageKey || event.key === null) setItems(readPinnedResults());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const save = (next: PinnedResult[]) => {
    setItems(next);
    try {
      localStorage.setItem(pinnedResultsLocalStorageKey, JSON.stringify(next));
      setStorageFailed(false);
      return true;
    } catch {
      setStorageFailed(true);
      return false;
    }
  };

  const pin = (session: SessionInput) => {
    let timestamp = Date.now();
    while (items.some((item) => item.timestamp === timestamp)) timestamp += 1;
    return save([{ ...session, timestamp, character: items[0]?.character }, ...items]);
  };

  const change = (timestamp: number, field: 'character' | 'comment', value: string) => {
    save(items.map((item) => (item.timestamp === timestamp ? { ...item, [field]: value || undefined } : item)));
  };

  return {
    items,
    storageFailed,
    pin,
    change,
    remove: (timestamp: number) => save(items.filter((item) => item.timestamp !== timestamp)),
    clear: () => save([]),
  };
}
