import Link from 'next/link';

const GENRES = [
  { label: 'Jangari', href: '/catalog?genre=jangari' },
  { label: 'Drama', href: '/catalog?genre=drama' },
  { label: 'Komediya', href: '/catalog?genre=komediya' },
  { label: 'Triller', href: '/catalog?genre=triller' },
  { label: 'Fantastika', href: '/catalog?genre=fantastika' },
  { label: 'Animatsiya', href: '/catalog?genre=multfilm' },
];

const PAGES = [
  { label: 'Bosh sahifa', href: '/' },
  { label: 'Seriallar', href: '/catalog?type=series' },
  { label: 'Kinolar', href: '/catalog?type=movie' },
  { label: 'Katalog', href: '/catalog' },
  { label: 'Sevimlilar', href: '/favorites' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand" aria-label="FilmX — bosh sahifa">
              <img src="/icons/icon-192x192.png" alt="" className="brand-mark" width={30} height={30} />
              <span className="brand-name">Film<i>X</i></span>
            </Link>
            <p>O&apos;zbek tilidagi kinolar va seriallar katalogi. Sevimlilar va ko&apos;rish tarixi faqat sizning qurilmangizda saqlanadi.</p>
          </div>
          <nav aria-label="Sahifalar">
            <h3>Sahifalar</h3>
            <ul>{PAGES.map((l) => (<li key={l.href}><Link href={l.href}>{l.label}</Link></li>))}</ul>
          </nav>
          <nav aria-label="Janrlar">
            <h3>Janrlar</h3>
            <ul>{GENRES.map((l) => (<li key={l.href}><Link href={l.href}>{l.label}</Link></li>))}</ul>
          </nav>
        </div>
        <div className="footer-base">© {new Date().getFullYear()} FilmX</div>
      </div>
    </footer>
  );
}
