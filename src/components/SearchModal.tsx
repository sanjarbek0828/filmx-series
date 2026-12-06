'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { norm } from '@/lib/text';
import { hrefFor } from '@/lib/slim';
import { IconSearch } from '@/components/Icons';

interface SearchItem {
  id: string;
  type: 'movie' | 'series';
  title: string;
  poster: string;
  year: number;
  rating: number;
  genres: string[];
  country: string;
  totalEpisodes?: number;
}

let searchCache: SearchItem[] | null = null;

export default function SearchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[]>(() => searchCache || []);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelected(0);
      return;
    }
    document.body.style.overflow = 'hidden';
    const focus = window.setTimeout(() => inputRef.current?.focus(), 40);

    if (searchCache?.length) {
      setItems(searchCache);
    } else {
      setFailed(false);
      fetch('/api/search')
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.json();
        })
        .then((data) => {
          if (data?.items) {
            searchCache = data.items;
            setItems(data.items);
          }
        })
        .catch(() => setFailed(true));
    }
    return () => {
      document.body.style.overflow = '';
      window.clearTimeout(focus);
    };
  }, [isOpen]);

  const results = useMemo(() => {
    const q = norm(query);
    if (!q) return items.slice(0, 8);
    return items
      .filter(
        (it) =>
          norm(it.title).includes(q) ||
          it.genres?.some((g) => norm(g).includes(q)) ||
          norm(it.country).includes(q) ||
          String(it.year).includes(q)
      )
      .slice(0, 12);
  }, [query, items]);

  useEffect(() => setSelected(0), [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((p) => (results.length ? (p + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((p) => (results.length ? (p - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter') {
        const it = results[selected];
        if (it) {
          onClose();
          router.push(hrefFor(it));
        } else if (query.trim()) {
          onClose();
          router.push(`/catalog?q=${encodeURIComponent(query.trim())}`);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, results, selected, query, onClose, router]);

  if (!isOpen) return null;

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Qidiruv" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-search">
          <IconSearch size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nomi, janri, davlati yoki yili"
            aria-label="Qidiruv so'zi"
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>

        <div className="modal-list">
          {failed && items.length === 0 ? (
            <p className="modal-label">Qidiruv ro&apos;yxati yuklanmadi. Internetni tekshirib, qayta oching.</p>
          ) : results.length > 0 ? (
            <>
              <div className="modal-label">{query.trim() ? `${results.length} ta natija` : 'Mashhur asarlar'}</div>
              {results.map((it, i) => (
                <button
                  type="button"
                  key={it.id}
                  className={`result ${i === selected ? 'is-sel' : ''}`}
                  style={{ width: '100%', textAlign: 'left' }}
                  onMouseEnter={() => setSelected(i)}
                  onClick={() => go(hrefFor(it))}
                >
                  <img className="thumb" src={it.poster} alt="" loading="lazy" onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')} />
                  <span>
                    <b>{it.title}</b>
                    <small>
                      {it.type === 'series' ? `Serial${it.totalEpisodes ? `, ${it.totalEpisodes} qism` : ''}` : 'Kino'}, {it.year}
                    </small>
                  </span>
                  <span className="rate">{it.rating?.toFixed(1)}</span>
                </button>
              ))}
              {query.trim() && (
                <button type="button" className="result" style={{ width: '100%', textAlign: 'left' }} onClick={() => go(`/catalog?q=${encodeURIComponent(query.trim())}`)}>
                  <span><b>Katalogda hammasini ko&apos;rish</b><small>&laquo;{query.trim()}&raquo; bo&apos;yicha</small></span>
                </button>
              )}
            </>
          ) : (
            <div className="state" style={{ margin: 16, border: 0 }}>
              <h2>&laquo;{query}&raquo; topilmadi</h2>
              <p>Imloni tekshiring yoki qisqaroq yozing. Janr yoki yil bo&apos;yicha ham qidirish mumkin.</p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('/catalog')}>Katalogni ochish</button>
            </div>
          )}
        </div>

        <div className="modal-foot">
          <span><kbd>↑↓</kbd>tanlash</span>
          <span><kbd>Enter</kbd>ochish</span>
          <span><kbd>Esc</kbd>yopish</span>
        </div>
      </div>
    </div>
  );
}
