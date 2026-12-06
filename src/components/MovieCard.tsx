'use client';

import Link from 'next/link';
import { memo } from 'react';
import { MediaItem } from '@/types';
import { useFavorites } from '@/hooks/useFavorites';
import { useWatchHistory } from '@/hooks/useWatchHistory';
import { hrefFor } from '@/lib/slim';
import Poster from '@/components/Poster';
import { IconHeart, IconStar } from '@/components/Icons';

function MovieCard({ item }: { item: MediaItem }) {
  const { isFavorite, toggleFavorite, isLoaded } = useFavorites();
  const { getProgress } = useWatchHistory();

  const favorited = isLoaded && isFavorite(item.id);
  const progress = getProgress(item.id);
  const episodes = item.type === 'series' ? item.totalEpisodes : 0;
  const country = item.country?.split(',')[0];

  return (
    <article className="card">
      <Link href={hrefFor(item)} className="card-link">
        <div className="card-poster">
          <Poster src={item.poster} title={item.title} />
          {item.type === 'series' && <span className="card-tag">{episodes ? `${episodes} qism` : 'Serial'}</span>}
          <span className="card-rating">
            <IconStar size={12} />
            {item.rating ? item.rating.toFixed(1) : '—'}
          </span>
          {progress && progress.progressPercent > 2 && (
            <span className="card-watched" aria-label={`${progress.progressPercent}% ko'rilgan`}>
              <i style={{ width: `${progress.progressPercent}%` }} />
            </span>
          )}
        </div>
        <h3 className="card-title">{item.title}</h3>
        <p className="card-meta">
          <b>{item.year}</b>
          {country}
        </p>
      </Link>
      {isLoaded && (
        <button
          type="button"
          className="fav-btn"
          aria-pressed={favorited}
          aria-label={favorited ? `${item.title} — sevimlilardan olib tashlash` : `${item.title} — sevimlilarga qo'shish`}
          onClick={() => toggleFavorite(item)}
        >
          <IconHeart size={18} filled={favorited} />
        </button>
      )}
    </article>
  );
}

export default memo(MovieCard);
