'use client';

import { useState, useEffect, useCallback } from 'react';
import { MediaItem } from '@/types';
import { slimItem } from '@/lib/slim';

const FAVORITES_KEY = 'filmx_favorites_v1';
const EVENT = 'filmx_favorites_updated';

function read(): MediaItem[] {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? (JSON.parse(stored) as MediaItem[]) : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<MediaItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setFavorites(read());
    setIsLoaded(true);
    const sync = () => setFavorites(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleFavorite = useCallback((item: MediaItem) => {
    // Har doim saqlangan qiymatdan boshlaymiz, shunda bir nechta kartochka bir-biriga xalaqit bermaydi.
    const current = read();
    const exists = current.some((f) => f.id === item.id);
    const updated = exists ? current.filter((f) => f.id !== item.id) : [slimItem(item), ...current];
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Sevimlilarni saqlab bo\'lmadi', e);
    }
    setFavorites(updated);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  const isFavorite = useCallback((id: string) => favorites.some((f) => f.id === id), [favorites]);

  return { favorites, isFavorite, toggleFavorite, favoritesCount: favorites.length, isLoaded };
}
