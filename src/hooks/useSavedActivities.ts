import { useState, useEffect } from 'react';

const STORAGE_KEY = 'kidsfinder_saved';

function loadSaved(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function persistSaved(ids: Set<string>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

export function useSavedActivities() {
  const [savedIds, setSavedIds] = useState<Set<string>>(loadSaved);

  useEffect(() => {
    persistSaved(savedIds);
  }, [savedIds]);

  const toggleSaved = (id: string) => {
    setSavedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const isSaved = (id: string) => savedIds.has(id);

  return { savedIds, toggleSaved, isSaved, savedCount: savedIds.size };
}
