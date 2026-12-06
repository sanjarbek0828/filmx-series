import { MediaItem } from '@/types';
import Poster from '@/components/Poster';
import { fmtDuration } from '@/lib/text';

export default function MediaDetails({ item }: { item: MediaItem }) {
  const rows: [string, string | undefined][] = [
    ['Asl nomi', item.rawTitle && item.rawTitle !== item.title ? item.rawTitle : undefined],
    ['Yili', String(item.year)],
    ['Davlat', item.country],
    ['Davomiyligi', item.type === 'movie' ? fmtDuration(item.duration) : undefined],
    ['Fasllar', item.type === 'series' ? `${item.seasons.length} ta` : undefined],
    ['Qismlar', item.type === 'series' ? `${item.totalEpisodes} ta` : undefined],
    ['Janr', item.genres?.join(', ')],
    ['Rollarda', item.actors?.join(', ')],
    ['Sifat', item.quality],
  ];

  return (
    <div className="detail">
      <div>
        <h2>{item.type === 'series' ? 'Serial haqida' : 'Film haqida'}</h2>
        <p className="synopsis">{item.description}</p>
        <dl className="dl">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
      </div>
      <div className="detail-poster">
        <Poster src={item.poster} title={item.title} />
      </div>
    </div>
  );
}
