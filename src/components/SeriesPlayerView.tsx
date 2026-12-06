'use client';

import { useEffect, useMemo, useState } from 'react';
import { Series, Episode, MediaItem } from '@/types';
import VideoPlayer from '@/components/VideoPlayer';
import EpisodeSelector from '@/components/EpisodeSelector';
import MovieCard from '@/components/MovieCard';
import Rail from '@/components/Rail';
import WatchHead from '@/components/WatchHead';
import MediaDetails from '@/components/MediaDetails';
import { useWatchHistory } from '@/hooks/useWatchHistory';

export default function SeriesPlayerView({ series, relatedSeries }: { series: Series; relatedSeries: MediaItem[] }) {
  const { getProgress, isLoaded } = useWatchHistory();
  const firstEpisode = series.seasons[0]?.episodes[0];

  const [seasonIndex, setSeasonIndex] = useState(0);
  const [episode, setEpisode] = useState<Episode | undefined>(firstEpisode);
  const [restored, setRestored] = useState(false);

  // Oxirgi ko'rilgan qismni tiklaymiz (hydration'dan keyin, mos kelmaslik bo'lmasligi uchun).
  useEffect(() => {
    if (!isLoaded || restored) return;
    setRestored(true);
    const saved = getProgress(series.id);
    if (!saved?.episodeId) return;
    series.seasons.forEach((s, si) => {
      const ep = s.episodes.find((e) => e.id === saved.episodeId);
      if (ep) {
        setSeasonIndex(si);
        setEpisode(ep);
      }
    });
  }, [isLoaded, restored, getProgress, series]);

  const next = useMemo(() => {
    if (!episode) return null;
    const season = series.seasons[seasonIndex];
    const i = season?.episodes.findIndex((e) => e.id === episode.id) ?? -1;
    if (i >= 0 && i < season.episodes.length - 1) {
      return { seasonIndex, episode: season.episodes[i + 1] };
    }
    const nextSeason = series.seasons[seasonIndex + 1];
    if (nextSeason?.episodes.length) return { seasonIndex: seasonIndex + 1, episode: nextSeason.episodes[0] };
    return null;
  }, [series.seasons, seasonIndex, episode]);

  const select = (si: number, ep: Episode) => {
    setSeasonIndex(si);
    setEpisode(ep);
    document.getElementById('player')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const seasonLabel = (si: number) => (series.seasons.length > 1 ? `${series.seasons[si]?.seasonTitle}, ` : '');
  const label = (si: number, ep: Episode) => `${seasonLabel(si)}${ep.episodeNumber}-qism`;

  return (
    <div className="watch">
      <div className="watch-bg" aria-hidden="true"><img src={series.poster} alt="" /></div>
      <div className="container">
        <WatchHead item={series} />

        <div id="player" style={{ scrollMarginTop: 80 }}>
          {episode ? (
            <VideoPlayer
              src={episode.videoUrl}
              poster={series.backdrop}
              title={series.title}
              episodeId={episode.id}
              episodeTitle={label(seasonIndex, episode)}
              nextEpisodeTitle={next ? label(next.seasonIndex, next.episode) : undefined}
              onEnded={next ? () => select(next.seasonIndex, next.episode) : undefined}
              mediaItem={series}
            />
          ) : (
            <div className="state">
              <h2>Qismlar hali qo&apos;shilmagan</h2>
              <p>Bu serialning qismlari ro&apos;yxatda yo&apos;q. Keyinroq qayta tekshiring.</p>
            </div>
          )}
        </div>

        <EpisodeSelector
          seasons={series.seasons}
          activeSeasonIndex={seasonIndex}
          activeEpisodeId={episode?.id ?? ''}
          onSelectEpisode={select}
        />

        <MediaDetails item={series} />

        {relatedSeries.length > 0 && (
          <section className="section" style={{ paddingBottom: 48 }}>
            <div className="section-head"><h2 className="section-title">Boshqa seriallar</h2></div>
            <Rail label="Boshqa seriallar">
              {relatedSeries.slice(0, 12).map((it) => (<MovieCard key={it.id} item={it} />))}
            </Rail>
          </section>
        )}
      </div>
    </div>
  );
}
