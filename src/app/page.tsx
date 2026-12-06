import Link from 'next/link';
import { getMovies, getSeries, getFeaturedMedia } from '@/lib/data';
import { slimItem, cardItem } from '@/lib/slim';
import Hero from '@/components/Hero';
import MovieCard from '@/components/MovieCard';
import ContinueWatching from '@/components/ContinueWatching';
import Rail from '@/components/Rail';
import { MediaItem } from '@/types';

const QUICK = [
  { label: 'Seriallar', href: '/catalog?type=series' },
  { label: 'Kinolar', href: '/catalog?type=movie' },
  { label: 'Hind', href: '/catalog?country=hind' },
  { label: 'AQSH', href: '/catalog?country=aqsh' },
  { label: 'Koreya', href: '/catalog?country=koreya' },
  { label: 'Turkiya', href: '/catalog?country=turkiya' },
  { label: 'Jangari', href: '/catalog?genre=jangari' },
  { label: 'Drama', href: '/catalog?genre=drama' },
  { label: 'Komediya', href: '/catalog?genre=komediya' },
  { label: 'Triller', href: '/catalog?genre=triller' },
  { label: 'Fantastika', href: '/catalog?genre=fantastika' },
  { label: 'Qo\'rqinchli', href: '/catalog?genre=qo\'rqinchli' },
];

function Shelf({ title, sub, href, items }: { title: string; sub?: string; href: string; items: MediaItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="section" aria-label={title}>
      <div className="section-head">
        <div>
          <h2 className="section-title">{title}</h2>
          {sub && <p className="section-sub">{sub}</p>}
        </div>
        <Link href={href} className="text-link">Hammasi</Link>
      </div>
      <Rail label={title}>
        {items.map((it) => (<MovieCard key={it.id} item={it} />))}
      </Rail>
    </section>
  );
}

export default function HomePage() {
  const movies = getMovies();
  const series = getSeries();

  const featured = getFeaturedMedia();
  const heroItems = (featured.length >= 3 ? featured : [...series, ...movies]).slice(0, 6).map(slimItem);

  const newest = (list: MediaItem[]) => [...list].sort((a, b) => b.year - a.year || b.rating - a.rating);
  const slim = (list: MediaItem[], n: number) => list.slice(0, n).map(cardItem);

  const newSeries = slim(newest(series), 14);
  const newMovies = slim(newest(movies), 14);
  const topRated = slim([...movies, ...series].sort((a, b) => b.rating - a.rating), 14);
  const hind = slim(newest(movies.filter((m) => m.country?.toLowerCase().includes('hind'))), 14);
  const korea = slim(newest([...movies, ...series].filter((m) => m.country?.toLowerCase().includes('koreya'))), 14);
  const thrillers = slim(newest([...movies, ...series].filter((m) => m.genres?.some((g) => g.toLowerCase().includes('triller')))), 14);

  return (
    <>
      <Hero items={heroItems} />

      <div className="container">
        <h2 className="sr-only">Tezkor bo&apos;limlar</h2>
        <div className="chips" role="list">
          {QUICK.map((q) => (
            <Link key={q.href} href={q.href} className="chip" role="listitem">{q.label}</Link>
          ))}
        </div>

        <ContinueWatching />

        <Shelf title="Yangi seriallar" sub="Qismlari bilan, o'zbek tilida" href="/catalog?type=series" items={newSeries} />
        <Shelf title="Yangi kinolar" sub="Eng so'nggi chiqqanlari" href="/catalog?type=movie" items={newMovies} />
        <Shelf title="Eng yuqori baholangan" href="/catalog?sort=rating" items={topRated} />
        <Shelf title="Hind kinolari" href="/catalog?country=hind" items={hind} />
        <Shelf title="Koreya asarlari" href="/catalog?country=koreya" items={korea} />
        <Shelf title="Triller" sub="Nafas rostlab ko'riladiganlar" href="/catalog?genre=triller" items={thrillers} />

        <div className="band">
          <div>
            <h2 className="display">{movies.length} ta kino va {series.length} ta serial bir joyda</h2>
            <p>Janr, davlat va yil bo&apos;yicha saralang. Yoqqanini sevimlilarga qo&apos;shing, to&apos;xtagan joyingizdan davom eting.</p>
          </div>
          <div className="band-actions">
            <Link href="/catalog" className="btn btn-lamp">Katalogni ochish</Link>
            <Link href="/favorites" className="btn btn-ghost">Sevimlilarim</Link>
          </div>
        </div>
      </div>
    </>
  );
}
