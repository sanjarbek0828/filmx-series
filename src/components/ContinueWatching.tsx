'use client';

import Link from 'next/link';
import { useWatchHistory } from '@/hooks/useWatchHistory';
import { hrefFor } from '@/lib/slim';
import Poster from '@/components/Poster';
import { IconClose } from '@/components/Icons';

export default function ContinueWatching() {
  const { history, removeHistoryItem, isLoaded } = useWatchHistory();
  const list = history.filter((h) => h.progressPercent > 1 && h.progressPercent < 95).slice(0, 4);

  if (!isLoaded || list.length === 0) return null;

  return (
    <section className="section" aria-labelledby="resume-title">
      <div className="section-head">
        <div>
          <h2 className="section-title" id="resume-title">Ko&apos;rishni davom ettiring</h2>
          <p className="section-sub">To&apos;xtagan joyingizdan boshlanadi</p>
        </div>
      </div>
      <div className="resume-list">
        {list.map((r) => (
          <div className="resume" key={r.id}>
            <Poster src={r.item.poster} title={r.item.title} />
            <div className="resume-body">
              <div className="resume-title">{r.item.title}</div>
              <div className="resume-ep">{r.episodeTitle || (r.item.type === 'series' ? 'Serial' : 'Kino')}</div>
              <div className="resume-bar" aria-hidden="true"><i style={{ width: `${r.progressPercent}%` }} /></div>
              <div className="resume-pct">{r.progressPercent}% ko&apos;rilgan</div>
            </div>
            <Link href={hrefFor(r.item)} className="resume-link" aria-label={`${r.item.title} — davom ettirish`} />
            <button type="button" className="resume-x" onClick={() => removeHistoryItem(r.id)} aria-label={`${r.item.title} — ro'yxatdan olib tashlash`}>
              <IconClose size={16} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
