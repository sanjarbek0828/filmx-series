'use client';

import { useState, useEffect, useCallback } from 'react';
import { MediaItem } from '@/types';
import { slimItem } from '@/lib/slim';

export interface WatchHistoryItem {
  id: string;
  item: MediaItem;
  currentTime: number;
  duration: number;
  progressPercent: number;
  episodeId?: string;
  episodeTitle?: string;
  updatedAt: number;
}

const HISTORY_KEY = 'filmx_watch_history_v1';
const EVENT = 'filmx_history_updated';

function read(): WatchHistoryItem[] {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? (JSON.parse(stored) as WatchHistoryItem[]) : [];
  } catch {
    return [];
  }
}

function write(list: WatchHistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* kvota to'lgan bo'lishi mumkin — tarix muhim emas */
  }
}

export function useWatchHistory() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHistory(read());
    setIsLoaded(true);
    const sync = () => setHistory(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const recordProgress = useCallback(
    (item: MediaItem, currentTime: number, duration: number, episodeId?: string, episodeTitle?: string) => {
      if (!duration || duration <= 0 || !isFinite(duration)) return;
      const progressPercent = Math.min(100, Math.round((currentTime / duration) * 100));
      const entry: WatchHistoryItem = {
        id: item.id,
        item: slimItem(item),
        currentTime,
        duration,
        progressPercent,
        episodeId,
        episodeTitle,
        updatedAt: Date.now(),
      };
      write([entry, ...read().filter((h) => h.id !== item.id)].slice(0, 20));
    },
    []
  );

  const markAsWatched = useCallback(
    (item: MediaItem, episodeId?: string, episodeTitle?: string) => recordProgress(item, 100, 100, episodeId, episodeTitle),
    [recordProgress]
  );

  const isWatched = useCallback(
    (id: string) => history.some((h) => h.id === id && h.progressPercent >= 90),
    [history]
  );

  const getProgress = useCallback((id: string) => history.find((h) => h.id === id), [history]);

  const removeHistoryItem = useCallback((id: string) => write(read().filter((h) => h.id !== id)), []);

  return { history, recordProgress, markAsWatched, isWatched, getProgress, removeHistoryItem, isLoaded };
}
