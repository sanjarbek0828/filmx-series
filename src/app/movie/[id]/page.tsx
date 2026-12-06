import { getMovies, getMediaById } from '@/lib/data';
import { notFound } from 'next/navigation';
import VideoPlayer from '@/components/VideoPlayer';
import MovieCard from '@/components/MovieCard';
import Rail from '@/components/Rail';
import WatchHead from '@/components/WatchHead';
import MediaDetails from '@/components/MediaDetails';
import { cardItem } from '@/lib/slim';
import { Movie } from '@/types';

import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const item = getMediaById(id) || getMovies().find(m => m.id === id || m.id.includes(id));
  if (!item) {
    return { title: 'Kino topilmadi — FilmX' };
  }

  const title = `${item.title} (${item.year}) Uzbek tilida tomosha qilish — FilmX`;
  const description = item.description 
    ? `${item.title} (${item.year}) Uzbek tilida: ${item.description.slice(0, 160)}... Bepul 1080p HD sifatda FilmX da tomosha qiling.`
    : `${item.title} (${item.year}) kinoni 1080p Full HD sifatda FilmX portalida bepul tomosha qiling. Janr: ${item.genres?.join(', ') || 'Kino'}.`;
  const canonicalUrl = `https://filmx-series.vercel.app/movie/${encodeURIComponent(item.id)}`;

  return {
    title,
    description,
    keywords: [
      item.title,
      `${item.title} uzbek tilida`,
      `${item.title} tarjima kino`,
      `${item.title} ${item.year}`,
      'filmx kino',
      ...(item.genres || [])
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'FilmX',
      type: 'video.movie',
      locale: 'uz_UZ',
      images: [
        {
          url: item.backdrop || item.poster,
          width: 1200,
          height: 630,
          alt: item.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [item.backdrop || item.poster],
    },
  };
}

export async function generateStaticParams() {
  const movies = getMovies();
  return movies.map((m) => ({ id: m.id }));
}

export default async function MoviePage({ params }: PageProps) {
  const { id } = await params;
  const item = getMediaById(id);

  if (!item || item.type !== 'movie') {
    const fallbackMovie = getMovies().find(m => m.id === id || m.id.includes(id));
    if (!fallbackMovie) {
      notFound();
    }
    return <MoviePageView movie={fallbackMovie} />;
  }

  return <MoviePageView movie={item as Movie} />;
}

function MoviePageView({ movie }: { movie: Movie }) {
  const relatedMovies = getMovies()
    .filter(m => m.id !== movie.id)
    .sort((a, b) => {
      const shared = (x: Movie) => x.genres.filter(g => movie.genres.includes(g)).length;
      return shared(b) - shared(a) || b.rating - a.rating;
    })
    .slice(0, 12)
    .map(cardItem);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Movie',
        '@id': `https://filmx-series.vercel.app/movie/${encodeURIComponent(movie.id)}#movie`,
        url: `https://filmx-series.vercel.app/movie/${encodeURIComponent(movie.id)}`,
        name: movie.title,
        alternateName: movie.rawTitle,
        headline: `${movie.title} (${movie.year}) Uzbek tilida tomosha qilish`,
        description: movie.description || `${movie.title} kinoni 1080p Full HD sifatda FilmX portalida bepul tomosha qiling.`,
        image: movie.backdrop || movie.poster,
        datePublished: `${movie.year}-01-01`,
        inLanguage: 'uz',
        genre: movie.genres,
        duration: movie.duration,
        countryOfOrigin: movie.country ? { '@type': 'Country', name: movie.country } : undefined,
        actor: (movie.actors || []).map(actor => ({
          '@type': 'Person',
          name: actor,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Bosh sahifa',
            item: 'https://filmx-series.vercel.app',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Tarjima Kinolar',
            item: 'https://filmx-series.vercel.app/catalog?type=movie',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: movie.title,
            item: `https://filmx-series.vercel.app/movie/${encodeURIComponent(movie.id)}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="watch">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="watch-bg" aria-hidden="true"><img src={movie.poster} alt="" /></div>
      <div className="container">
        <WatchHead item={movie} />

        <VideoPlayer
          src={movie.videoUrl}
          poster={movie.backdrop}
          title={movie.title}
          mediaItem={movie}
        />

        <MediaDetails item={movie} />

        {relatedMovies.length > 0 && (
          <section className="section" style={{ paddingBottom: 48 }}>
            <div className="section-head"><h2 className="section-title">O&apos;xshash kinolar</h2></div>
            <Rail label="O'xshash kinolar">
              {relatedMovies.map((it) => (<MovieCard key={it.id} item={it} />))}
            </Rail>
          </section>
        )}
      </div>
    </div>
  );
}
