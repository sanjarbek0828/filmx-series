import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container page">
      <div className="state">
        <h1>Sahifa topilmadi</h1>
        <p>Havola eskirgan bo&apos;lishi yoki asar ro&apos;yxatdan olib tashlangan bo&apos;lishi mumkin.</p>
        <div className="state-actions">
          <Link href="/" className="btn btn-lamp">Bosh sahifaga</Link>
          <Link href="/catalog" className="btn btn-ghost">Katalogni ochish</Link>
        </div>
      </div>
    </div>
  );
}
