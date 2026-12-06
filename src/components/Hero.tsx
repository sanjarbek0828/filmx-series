'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { MediaItem } from '@/types';
import { hrefFor } from '@/lib/slim';
import { fmtDuration } from '@/lib/text';
import { useFavorites } from '@/hooks/useFavorites';
import Poster from '@/components/Poster';
import { IconHeart, IconPlay, IconStar } from '@/components/Icons';

const ROTATE_MS = 7000;

export default function Hero({ items }: { items: MediaItem[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const { isFavorite, toggleFavorite, isLoaded } = useFavorites();

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const next = useCallback(() => setIndex((i) => (i + 1) % items.length), [items.length]);

  useEffect(() => {
    if (paused || reduceMotion || items.length < 2) return;
    const t = window.setTimeout(next, ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, reduceMotion, next, items.length]);

  // Tab yashirin bo'lsa, aylanishni to'xtatamiz.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  if (items.length === 0) return null;
  const item = items[index];
  const fav = isLoaded && isFavorite(item.id);
  const kind = item.type === 'series' ? 'Serial' : 'Kino';
  const extra = item.type === 'series' && item.totalEpisodes ? `${item.totalEpisodes} qism` : (item.type === 'movie' && fmtDuration(item.duration)) || '';

  return (
    <section
      className={`hero ${paused ? 'is-paused' : ''}`}
      aria-roledescription="karusel"
      aria-label="Tanlangan asarlar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-bg" aria-hidden="true">
        {items.map((it, i) => (
          <img key={it.id} src={it.poster} alt="" className={i === index ? 'is-on' : ''} loading={i === 0 ? 'eager' : 'lazy'} />
        ))}
      </div>

      <div className="container">
        <div className="hero-stage">
          <div className="hero-copy" key={item.id} aria-live="polite">
            <div className="hero-kind">
              <span className="tag">{kind}</span>
              <span className="rate">
                <IconStar size={13} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                {item.rating.toFixed(1)}
              </span>
              <span>{item.year}</span>
              {item.country && <span>{item.country.split(',')[0]}</span>}
              {extra && <span>{extra}</span>}
            </div>
            <h1 className="hero-title">{item.title}</h1>
            <p className="hero-desc">{item.description}</p>
            <div className="hero-actions">
              <Link href={hrefFor(item)} className="btn btn-lamp">
                <IconPlay size={16} />
                Tomosha qilish
              </Link>
              <button type="button" className="btn btn-ghost" aria-pressed={fav} onClick={() => toggleFavorite(item)}>
                <IconHeart size={18} filled={fav} style={fav ? { color: 'var(--chili)' } : undefined} />
                {fav ? 'Sevimlilarda' : 'Sevimlilarga'}
              </button>
            </div>
          </div>

          <Link href={hrefFor(item)} className="hero-poster" key={`p-${item.id}`} tabIndex={-1} aria-hidden="true">
            <Poster src={item.poster} title={item.title} priority />
          </Link>
        </div>

        <div className="afisha" role="tablist" aria-label="Asarni tanlang">
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={`afisha-item ${i === index ? 'is-active' : ''}`}
              onClick={() => setIndex(i)}
            >
              <Poster src={it.poster} title={it.title} />
              <div>
                <span>{it.title}</span>
                <small>{it.type === 'series' ? 'Serial' : 'Kino'}, {it.year}</small>
              </div>
              {i === index && !reduceMotion && <i className="bar" style={{ ['--dur' as string]: `${ROTATE_MS}ms` }} key={`${index}-bar`} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
