'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useFavorites } from '@/hooks/useFavorites';
import MovieCard from '@/components/MovieCard';

type Filter = 'all' | 'movie' | 'series';

export default function FavoritesPage() {
  const { favorites, isLoaded } = useFavorites();
  const [filter, setFilter] = useState<Filter>('all');

  const counts = useMemo(
    () => ({ all: favorites.length, movie: favorites.filter((f) => f.type === 'movie').length, series: favorites.filter((f) => f.type === 'series').length }),
    [favorites]
  );
  const shown = filter === 'all' ? favorites : favorites.filter((f) => f.type === filter);

  return (
    <div className="container page">
      <h1 className="page-title">Sevimlilar</h1>
      <p className="page-lead">Saqlaganlaringiz shu qurilmada turadi. Ularni boshqa qurilmada ko&apos;rish uchun u yerda ham qo&apos;shing.</p>

      {favorites.length > 0 && (
        <div className="chips" role="group" aria-label="Turi bo'yicha">
          {([['all', 'Hammasi'], ['movie', 'Kinolar'], ['series', 'Seriallar']] as [Filter, string][]).map(([k, label]) => (
            <button key={k} type="button" className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {label} ({counts[k]})
            </button>
          ))}
        </div>
      )}

      <div style={{ marginTop: 28 }}>
        {!isLoaded ? (
          <p className="section-sub">Yuklanmoqda…</p>
        ) : shown.length > 0 ? (
          <div className="grid">{shown.map((it) => (<MovieCard key={it.id} item={it} />))}</div>
        ) : (
          <div className="state">
            <h2>{favorites.length ? 'Bu turda hech narsa yo\'q' : 'Hali hech narsa saqlanmagan'}</h2>
            <p>Kartochkadagi yurak belgisini bosing, asar shu yerda paydo bo&apos;ladi.</p>
            <div className="state-actions">
              <Link href="/catalog" className="btn btn-lamp">Katalogni ochish</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
