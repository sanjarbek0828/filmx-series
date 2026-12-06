'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useFavorites } from '@/hooks/useFavorites';
import { IconFilm, IconHeart, IconHome, IconSearch, IconTv } from '@/components/Icons';

function Dock() {
  const pathname = usePathname();
  const type = useSearchParams().get('type');
  const { favoritesCount, isLoaded } = useFavorites();

  const isHome = pathname === '/';
  const isSeries = pathname.startsWith('/series') || (pathname === '/catalog' && type === 'series');
  const isMovies = pathname.startsWith('/movie') || (pathname === '/catalog' && type === 'movie');
  const isFav = pathname === '/favorites';

  return (
    <div className="dock-inner">
      <Link href="/" className={`dock-item ${isHome ? 'active' : ''}`} aria-current={isHome ? 'page' : undefined}>
        <IconHome size={22} />
        Asosiy
      </Link>
      <Link href="/catalog?type=series" className={`dock-item ${isSeries ? 'active' : ''}`} aria-current={isSeries ? 'page' : undefined}>
        <IconTv size={22} />
        Seriallar
      </Link>
      <Link href="/catalog?type=movie" className={`dock-item ${isMovies ? 'active' : ''}`} aria-current={isMovies ? 'page' : undefined}>
        <IconFilm size={22} />
        Kinolar
      </Link>
      <button type="button" className="dock-item" onClick={() => window.dispatchEvent(new CustomEvent('filmx_open_search'))}>
        <IconSearch size={22} />
        Qidiruv
      </button>
      <Link href="/favorites" className={`dock-item ${isFav ? 'active' : ''}`} aria-current={isFav ? 'page' : undefined}>
        <IconHeart size={22} filled={isFav} />
        Sevimlilar
        {isLoaded && favoritesCount > 0 && <span className="badge">{favoritesCount}</span>}
      </Link>
    </div>
  );
}

export default function MobileBottomNav() {
  return (
    <nav className="dock" aria-label="Mobil menyu">
      <Suspense fallback={<div className="dock-inner" />}>
        <Dock />
      </Suspense>
    </nav>
  );
}
