import { MediaItem } from '@/types';

/**
 * localStorage'ga saqlashdan oldin katta maydonlarni olib tashlaydi.
 * Serialning barcha fasl/qismlari (yuzlab havola) sevimlilar va tarixga kerak emas.
 */
export function slimItem(item: MediaItem): MediaItem {
  if (item.type === 'series') {
    return { ...item, seasons: [], description: item.description.slice(0, 220) };
  }
  return { ...item, description: item.description.slice(0, 220) };
}

export function hrefFor(item: Pick<MediaItem, 'id' | 'type'>): string {
  return item.type === 'series' ? `/series/${item.id}` : `/movie/${item.id}`;
}

/** Kartochka va katalog uchun eng yengil ko'rinish (tavsif, aktyorlar, qismlarsiz). */
export function cardItem(item: MediaItem): MediaItem {
  const { actors, rawTitle, url, backdrop, ...rest } = item as MediaItem & { actors?: string[]; rawTitle?: string; url?: string; backdrop?: string };
  void actors; void rawTitle; void url; void backdrop;
  if (rest.type === 'series') return { ...rest, description: '', seasons: [] } as MediaItem;
  return { ...rest, description: '' } as MediaItem;
}
