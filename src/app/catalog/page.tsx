import { getAllMedia } from '@/lib/data';
import { cardItem } from '@/lib/slim';
import CatalogView from '@/components/CatalogView';
import { Suspense } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Kino va Seriallar Katalogi — Barcha janrlar to'plami | FilmX",
  description: "FilmX katalogida 930+ dan ortiq tarjima kinolar, jangari, melodrama, komediya, fantastika filmlar va ko'p qismli seriallarni bepul tomosha qiling.",
  keywords: [
    'kino katalogi',
    'seriallar katalogi',
    'tarjima kinolar royxati',
    'barcha filmlar',
    'filmx katalog',
    'janrlar boyicha kinolar'
  ],
  alternates: {
    canonical: 'https://filmx-series.vercel.app/catalog',
  },
  openGraph: {
    title: "Kino va Seriallar Katalogi — FilmX",
    description: "930+ tarjima kinolar va seriallar to'plami. Bepul 1080p HD sifatda tomosha qiling.",
    url: 'https://filmx-series.vercel.app/catalog',
    siteName: 'FilmX',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Kino va Seriallar Katalogi — FilmX",
    description: "Barcha tarjima kinolar va yangi seriallar to'plami.",
  },
};

const breadcrumbLd = {
  '@context': 'https://schema.org',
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
      name: 'Katalog',
      item: 'https://filmx-series.vercel.app/catalog',
    },
  ],
};

export default function CatalogPage() {

  // Serial qismlari ro'yxati katalogga kerak emas — brauzerga faqat kartochka ma'lumoti yuboriladi.
  const allItems = getAllMedia().map(cardItem);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <Suspense fallback={
        <div className="container page">
          <h1 className="page-title">Katalog</h1>
        </div>
      }>
        <CatalogView initialItems={allItems} />
      </Suspense>
    </>
  );
}

