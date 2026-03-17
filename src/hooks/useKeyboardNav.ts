import { useEffect, useCallback, useRef } from 'react';
import type { Activity } from '../types/activity';

interface UseKeyboardNavOptions {
  activities: Activity[];
  onOpen: (activity: Activity) => void;
  isModalOpen: boolean;
}

export function useKeyboardNav({ activities, onOpen, isModalOpen }: UseKeyboardNavOptions) {
  const focusedIndex = useRef<number>(-1);
  const gridRef = useRef<HTMLDivElement>(null);

  const getFocusedCard = useCallback((): HTMLElement | null => {
    if (!gridRef.current || focusedIndex.current < 0) return null;
    const cards = gridRef.current.querySelectorAll<HTMLElement>('.activity-card');
    return cards[focusedIndex.current] ?? null;
  }, []);

  const focusCard = useCallback((index: number) => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll<HTMLElement>('.activity-card');
    if (index < 0 || index >= cards.length) return;
    focusedIndex.current = index;
    cards[index].focus();
    cards[index].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (isModalOpen) return;

    // Only activate if focus is in the grid or no input is focused
    const tag = (e.target as HTMLElement).tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

    const cards = gridRef.current?.querySelectorAll<HTMLElement>('.activity-card');
    if (!cards || cards.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight': {
        e.preventDefault();
        const next = Math.min(focusedIndex.current + 1, cards.length - 1);
        focusCard(next === -1 ? 0 : next);
        break;
      }
      case 'ArrowUp':
      case 'ArrowLeft': {
        e.preventDefault();
        if (focusedIndex.current <= 0) return;
        focusCard(focusedIndex.current - 1);
        break;
      }
      case 'Enter':
      case ' ': {
        const card = getFocusedCard();
        if (card && focusedIndex.current >= 0) {
          e.preventDefault();
          onOpen(activities[focusedIndex.current]);
        }
        break;
      }
      case 'Escape': {
        focusedIndex.current = -1;
        (document.activeElement as HTMLElement)?.blur();
        break;
      }
    }
  }, [activities, isModalOpen, focusCard, getFocusedCard, onOpen]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Reset index when activities change
  useEffect(() => {
    focusedIndex.current = -1;
  }, [activities]);

  return { gridRef };
}
