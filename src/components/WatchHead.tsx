import Link from 'next/link';
import { MediaItem } from '@/types';
import { IconStar } from '@/components/Icons';
import { fmtDuration } from '@/lib/text';

export default function WatchHead({ item }: { item: MediaItem }) {
  const isSeries = item.type === 'series';
  const country = item.country?.split(',')[0];
  return (
    <>
      <nav className="crumbs" aria-label="Sahifa yo'li">
        <Link href="/">Bosh sahifa</Link>
        <span aria-hidden="true">/</span>
        <Link href={isSeries ? '/catalog?type=series' : '/catalog?type=movie'}>{isSeries ? 'Seriallar' : 'Kinolar'}</Link>
      </nav>
      <header className="watch-head">
        <h1 className="watch-title">{item.title}</h1>
        <div className="facts">
          <span className="pill lamp">{isSeries ? 'Serial' : 'Kino'}</span>
          <span className="rate"><IconStar size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />{item.rating.toFixed(1)}</span>
          <span>{item.year}</span>
          {country && <span>{country}</span>}
          {item.type === 'movie' && item.duration && <span>{fmtDuration(item.duration)}</span>}
          {item.type === 'series' && <span>{item.totalSeasons || item.seasons.length} fasl, {item.totalEpisodes} qism</span>}
          {item.quality && <span className="pill">{item.quality}</span>}
        </div>
        {item.genres?.length > 0 && (
          <div className="facts" style={{ marginTop: 10 }}>
            {item.genres.map((g) => (
              <Link key={g} href={`/catalog?genre=${encodeURIComponent(g.toLowerCase())}`} className="chip" style={{ height: 30, fontSize: 13, padding: '0 12px' }}>
                {g}
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  );
}
