'use client';

import { useMemo, useState, useEffect } from 'react';
import { Season, Episode } from '@/types';
import { IconCheck, IconPlay } from '@/components/Icons';

interface EpisodeSelectorProps {
  seasons: Season[];
  activeSeasonIndex: number;
  activeEpisodeId: string;
  watchedEpisodeIds?: string[];
  onSelectEpisode: (seasonIndex: number, episode: Episode) => void;
}

export default function EpisodeSelector({ seasons, activeSeasonIndex, activeEpisodeId, watchedEpisodeIds = [], onSelectEpisode }: EpisodeSelectorProps) {
  const [selectedSeason, setSelectedSeason] = useState(activeSeasonIndex);
  const [filter, setFilter] = useState('');

  useEffect(() => setSelectedSeason(activeSeasonIndex), [activeSeasonIndex]);

  const current = seasons[selectedSeason] || seasons[0];

  const episodes = useMemo(() => {
    if (!current) return [];
    const q = filter.trim();
    if (!q) return current.episodes;
    return current.episodes.filter((ep) => String(ep.episodeNumber).startsWith(q));
  }, [current, filter]);

  if (!seasons || seasons.length === 0 || !current) return null;

  return (
    <section className="episodes" aria-labelledby="eps-title">
      <div className="episodes-head">
        <div>
          <h2 className="section-title" id="eps-title">Qismlar</h2>
          <p className="section-sub">
            {seasons.length > 1 ? `${seasons.length} fasl, ` : ''}
            {current.episodes.length} ta qism
          </p>
        </div>
        {current.episodes.length > 12 && (
          <div style={{ width: 200 }}>
            <label className="sr-only" htmlFor="ep-filter">Qism raqami</label>
            <input
              id="ep-filter"
              className="input"
              inputMode="numeric"
              placeholder="Qism raqami"
              value={filter}
              onChange={(e) => setFilter(e.target.value.replace(/\D/g, ''))}
            />
          </div>
        )}
      </div>

      {seasons.length > 1 && (
        <div className="seasons" role="tablist" aria-label="Fasllar">
          {seasons.map((s, i) => (
            <button
              key={s.seasonNumber}
              type="button"
              role="tab"
              aria-selected={selectedSeason === i}
              className={`chip ${selectedSeason === i ? 'is-on' : ''}`}
              onClick={() => { setSelectedSeason(i); setFilter(''); }}
            >
              {s.seasonTitle}
            </button>
          ))}
        </div>
      )}

      <div className={`ticket-grid ${episodes.length > 24 ? 'is-long' : ''}`}>
        {episodes.map((ep) => {
          const active = ep.id === activeEpisodeId && selectedSeason === activeSeasonIndex;
          const done = watchedEpisodeIds.includes(ep.id);
          return (
            <button
              key={ep.id}
              type="button"
              className={`ticket ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
              aria-current={active ? 'true' : undefined}
              onClick={() => onSelectEpisode(selectedSeason, ep)}
            >
              <span className="ticket-no">{ep.episodeNumber}<small>qism</small></span>
              <span className="ticket-sub">{active ? 'Ijroda' : done ? 'Ko\'rilgan' : ep.duration || ''}</span>
              <span className="ticket-state" aria-hidden="true">
                {active ? <IconPlay size={16} /> : done ? <IconCheck size={16} /> : null}
              </span>
            </button>
          );
        })}
      </div>

      {episodes.length === 0 && <p className="section-sub" style={{ marginTop: 16 }}>{filter}-qism topilmadi.</p>}
    </section>
  );
}
