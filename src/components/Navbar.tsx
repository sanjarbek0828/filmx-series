'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useFavorites } from '@/hooks/useFavorites';
import { usePwa } from '@/components/PwaProvider';
import SearchModal from '@/components/SearchModal';
import { IconDownload, IconHeart, IconSearch } from '@/components/Icons';

const NAV = [
  { label: 'Bosh sahifa', href: '/', key: 'home' },
  { label: 'Seriallar', href: '/catalog?type=series', key: 'series' },
  { label: 'Kinolar', href: '/catalog?type=movie', key: 'movie' },
  { label: 'Katalog', href: '/catalog', key: 'catalog' },
  { label: 'Sevimlilar', href: '/favorites', key: 'favorites' },
];

function NavLinks() {
  const pathname = usePathname();
  const type = useSearchParams().get('type');

  const activeKey =
    pathname === '/' ? 'home'
    : pathname.startsWith('/favorites') ? 'favorites'
    : pathname.startsWith('/series') ? 'series'
    : pathname.startsWith('/movie') ? 'movie'
    : pathname.startsWith('/catalog') ? (type === 'series' ? 'series' : type === 'movie' ? 'movie' : 'catalog')
    : '';

  return (
    <ul className="nav-links">
      {NAV.map((n) => (
        <li key={n.key}>
          <Link href={n.href} className={`nav-link ${activeKey === n.key ? 'active' : ''}`} aria-current={activeKey === n.key ? 'page' : undefined}>
            {n.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Navbar() {
  const { favoritesCount, isLoaded } = useFavorites();
  const { canInstall, install } = usePwa();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    const open = () => setSearchOpen(true);
    onScroll();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('filmx_open_search', open);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('filmx_open_search', open);
    };
  }, []);

  return (
    <>
      <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <Link href="/" className="brand" aria-label="FilmX — bosh sahifa">
            <img src="/icons/icon-192x192.png" alt="" className="brand-mark" width={30} height={30} />
            <span className="brand-name">Film<i>X</i></span>
          </Link>

          <nav aria-label="Asosiy menyu">
            <Suspense fallback={<ul className="nav-links" />}>
              <NavLinks />
            </Suspense>
          </nav>

          <div className="header-actions">
            <button type="button" className="search-pill" onClick={() => setSearchOpen(true)} aria-label="Qidiruv">
              <IconSearch size={18} />
              <span>Kino yoki serial qidiring</span>
              <kbd>Ctrl K</kbd>
            </button>

            {canInstall && (
              <button type="button" className="btn btn-ghost btn-sm install-btn" onClick={install} title="FilmX ilovasini o'rnatish">
                <IconDownload size={16} />
                <span>O&apos;rnatish</span>
              </button>
            )}

            <Link href="/favorites" className="icon-btn" aria-label={`Sevimlilar${isLoaded && favoritesCount ? `, ${favoritesCount} ta` : ''}`}>
              <IconHeart size={22} />
              {isLoaded && favoritesCount > 0 && <span className="badge">{favoritesCount}</span>}
            </Link>
          </div>
        </div>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
