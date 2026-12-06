'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { MediaItem } from '@/types';
import { norm } from '@/lib/text';
import MovieCard from '@/components/MovieCard';
import { IconClose, IconFilter } from '@/components/Icons';

const PAGE = 30;

const GENRES = ['Jangari', 'Drama', 'Triller', 'Komediya', 'Melodrama', 'Kriminal', 'Qo\'rqinchli', 'Detektiv', 'Sarguzasht', 'Fentezi', 'Fantastika', 'Oilaviy', 'Tarixiy', 'Biografiya', 'Multfilm', 'Anime', 'Harbiy', 'Sport'];

const COUNTRIES = [
  { label: 'Hindiston', value: 'hind' },
  { label: 'AQSH', value: 'aqsh' },
  { label: 'Janubiy Koreya', value: 'koreya' },
  { label: 'Turkiya', value: 'turkiya' },
  { label: 'Buyuk Britaniya', value: 'britaniya' },
  { label: 'Fransiya', value: 'fransiya' },
  { label: 'Qozog\'iston', value: 'qozog\'iston' },
  { label: 'Xitoy', value: 'xitoy' },
  { label: 'Rossiya', value: 'rossiya' },
  { label: 'SSSR', value: 'sssr' },
  { label: 'Yaponiya', value: 'yaponiya' },
  { label: 'O\'zbekiston', value: 'o\'zbekiston' },
];

const YEARS = [
  { label: '2026', value: '2026' },
  { label: '2025', value: '2025' },
  { label: '2024', value: '2024' },
  { label: '2020–2023', value: '2020-2023' },
  { label: '2010–2019', value: '2010-2019' },
  { label: '2000–2009', value: '2000-2009' },
  { label: '2000-yilgacha', value: 'retro' },
];

const SORTS = [
  { label: 'Yangilari oldin', value: 'newest' },
  { label: 'Reyting bo\'yicha', value: 'rating' },
  { label: 'Eskilari oldin', value: 'oldest' },
  { label: 'Nomi (A–Z)', value: 'alpha' },
  { label: 'Qismlar soni', value: 'episodes' },
];

const TYPES = [
  { label: 'Hammasi', value: 'all' },
  { label: 'Kinolar', value: 'movie' },
  { label: 'Seriallar', value: 'series' },
];

function inYearRange(year: number, range: string) {
  if (range === 'retro') return year < 2000;
  if (/^\d{4}$/.test(range)) return year === Number(range);
  const [a, b] = range.split('-').map(Number);
  return year >= a && year <= b;
}

export default function CatalogView({ initialItems }: { initialItems: MediaItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // URL — yagona haqiqat manbai: filtr o'zgarsa URL o'zgaradi, havolani ulashish mumkin.
  const type = params.get('type') || 'all';
  const genre = params.get('genre') || 'all';
  const country = params.get('country') || 'all';
  const year = params.get('year') || 'all';
  const minRating = params.get('rating') || '0';
  const sort = params.get('sort') || 'newest';
  const urlQuery = params.get('q') || '';

  const [query, setQuery] = useState(urlQuery);
  const [visible, setVisible] = useState(PAGE);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => setQuery(urlQuery), [urlQuery]);

  const setParam = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(patch).forEach(([k, v]) => {
        if (!v || v === 'all' || v === '0' || (k === 'sort' && v === 'newest')) next.delete(k);
        else next.set(k, v);
      });
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );

  // Qidiruv maydoni: yozib bo'lgach URL'ga yoziladi
  useEffect(() => {
    if (query === urlQuery) return;
    const t = window.setTimeout(() => setParam({ q: query.trim() || null }), 250);
    return () => window.clearTimeout(t);
  }, [query, urlQuery, setParam]);

  useEffect(() => setVisible(PAGE), [type, genre, country, year, minRating, sort, urlQuery]);

  useEffect(() => {
    document.body.style.overflow = sheetOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sheetOpen]);

  const items = useMemo(() => {
    const g = norm(genre);
    const c = norm(country);
    const q = norm(urlQuery);
    const r = parseFloat(minRating) || 0;

    const filtered = initialItems.filter((it) => {
      if (type !== 'all' && it.type !== type) return false;
      if (g !== 'all' && !it.genres?.some((x) => norm(x).includes(g))) return false;
      if (c !== 'all' && !norm(it.country).includes(c)) return false;
      if (year !== 'all' && !inYearRange(it.year, year)) return false;
      if (r > 0 && (it.rating || 0) < r) return false;
      if (q && !(norm(it.title).includes(q) || norm(it.country).includes(q) || it.genres?.some((x) => norm(x).includes(q)) || String(it.year) === q)) return false;
      return true;
    });

    const eps = (it: MediaItem) => (it.type === 'series' ? it.totalEpisodes || 1 : 1);
    return filtered.sort((a, b) => {
      switch (sort) {
        case 'rating': return b.rating - a.rating || b.year - a.year;
        case 'oldest': return a.year - b.year;
        case 'alpha': return a.title.localeCompare(b.title, 'uz');
        case 'episodes': return eps(b) - eps(a);
        default: return b.year - a.year || b.rating - a.rating;
      }
    });
  }, [initialItems, type, genre, country, year, minRating, sort, urlQuery]);

  const tags: { key: string; label: string }[] = [];
  if (type !== 'all') tags.push({ key: 'type', label: TYPES.find((t) => t.value === type)?.label || type });
  if (genre !== 'all') tags.push({ key: 'genre', label: GENRES.find((x) => norm(x) === norm(genre)) || genre });
  if (country !== 'all') tags.push({ key: 'country', label: COUNTRIES.find((x) => x.value === country)?.label || country });
  if (year !== 'all') tags.push({ key: 'year', label: YEARS.find((x) => x.value === year)?.label || year });
  if (minRating !== '0') tags.push({ key: 'rating', label: `Reyting ${minRating}+` });
  if (urlQuery) tags.push({ key: 'q', label: `«${urlQuery}»` });

  const title = type === 'series' ? 'Seriallar' : type === 'movie' ? 'Kinolar' : 'Katalog';

  return (
    <div className="container page">
      <h1 className="page-title">{title}</h1>
      <p className="page-lead">Janr, davlat va yil bo&apos;yicha saralang. Tanlovingiz havolada saqlanadi.</p>

      <div className="catalog">
        <div className={`sheet-backdrop ${sheetOpen ? 'is-open' : ''}`} onClick={() => setSheetOpen(false)} aria-hidden="true" />
        <aside className={`filters ${sheetOpen ? 'is-open' : ''}`} aria-label="Filtrlar">
          <div className="catalog-bar" style={{ marginBottom: 0 }}>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>Filtrlar</strong>
            <button type="button" className="icon-btn filter-toggle" onClick={() => setSheetOpen(false)} aria-label="Filtrlarni yopish"><IconClose size={20} /></button>
          </div>

          <div>
            <label className="field-label" htmlFor="cat-q">Nomi bo&apos;yicha</label>
            <input id="cat-q" className="input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Masalan: Forsaj" />
          </div>

          <div>
            <span className="field-label" id="lbl-type">Turi</span>
            <div className="seg" role="group" aria-labelledby="lbl-type">
              {TYPES.map((t) => (
                <button key={t.value} type="button" aria-pressed={type === t.value} onClick={() => setParam({ type: t.value })}>{t.label}</button>
              ))}
            </div>
          </div>

          <div>
            <span className="field-label" id="lbl-genre">Janr</span>
            <div className="genre-list" role="group" aria-labelledby="lbl-genre">
              {GENRES.map((g) => (
                <button key={g} type="button" className="chip" aria-pressed={norm(genre) === norm(g)} onClick={() => setParam({ genre: norm(genre) === norm(g) ? null : g.toLowerCase() })}>{g}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="cat-country">Davlat</label>
            <select id="cat-country" className="select" value={country} onChange={(e) => setParam({ country: e.target.value })}>
              <option value="all">Barchasi</option>
              {COUNTRIES.map((c) => (<option key={c.value} value={c.value}>{c.label}</option>))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="cat-year">Yil</label>
            <select id="cat-year" className="select" value={year} onChange={(e) => setParam({ year: e.target.value })}>
              <option value="all">Barchasi</option>
              {YEARS.map((y) => (<option key={y.value} value={y.value}>{y.label}</option>))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="cat-rating">Reyting</label>
            <select id="cat-rating" className="select" value={minRating} onChange={(e) => setParam({ rating: e.target.value })}>
              <option value="0">Barchasi</option>
              <option value="9">9 va yuqori</option>
              <option value="8">8 va yuqori</option>
              <option value="7">7 va yuqori</option>
            </select>
          </div>

          <div className="state-actions" style={{ justifyContent: 'stretch' }}>
            <button type="button" className="btn btn-lamp" style={{ flex: 1 }} onClick={() => setSheetOpen(false)}>{items.length} ta natijani ko&apos;rish</button>
          </div>
        </aside>

        <section aria-live="polite">
          <div className="catalog-bar">
            <p className="result-count"><b>{items.length}</b> ta natija</p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button type="button" className="btn btn-ghost btn-sm filter-toggle" onClick={() => setSheetOpen(true)}>
                <IconFilter size={16} /> Filtrlar{tags.length ? ` (${tags.length})` : ''}
              </button>
              <label className="sr-only" htmlFor="cat-sort">Saralash</label>
              <select id="cat-sort" className="select" style={{ height: 36, width: 'auto', fontSize: 14 }} value={sort} onChange={(e) => setParam({ sort: e.target.value })}>
                {SORTS.map((s) => (<option key={s.value} value={s.value}>{s.label}</option>))}
              </select>
            </div>
          </div>

          {tags.length > 0 && (
            <div className="active-tags">
              {tags.map((t) => (
                <button key={t.key} type="button" className="tag-x" onClick={() => setParam({ [t.key]: null })} aria-label={`${t.label} filtrini olib tashlash`}>
                  {t.label}<IconClose size={14} />
                </button>
              ))}
              <button type="button" className="text-link" onClick={() => router.replace(pathname, { scroll: false })}>Hammasini tozalash</button>
            </div>
          )}

          {items.length > 0 ? (
            <>
              <div className="grid">
                {items.slice(0, visible).map((it) => (<MovieCard key={it.id} item={it} />))}
              </div>
              {visible < items.length && (
                <div className="load-more">
                  <button type="button" className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
                    Yana {Math.min(PAGE, items.length - visible)} tasini ko&apos;rsatish
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="state">
              <h2>Hech narsa topilmadi</h2>
              <p>Tanlangan filtrlar birga hech bir asarga mos kelmadi. Ba&apos;zilarini olib tashlab ko&apos;ring.</p>
              <div className="state-actions">
                <button type="button" className="btn btn-lamp" onClick={() => router.replace(pathname, { scroll: false })}>Filtrlarni tozalash</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
