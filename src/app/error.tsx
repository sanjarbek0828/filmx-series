'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container page">
      <div className="state" role="alert">
        <h1>Sahifa ochilmadi</h1>
        <p>Kutilmagan xato yuz berdi. Qayta urinib ko&apos;ring, yordam bermasa bosh sahifaga qayting.</p>
        <div className="state-actions">
          <button type="button" className="btn btn-lamp" onClick={reset}>Qayta urinish</button>
          <a href="/" className="btn btn-ghost">Bosh sahifa</a>
        </div>
      </div>
    </div>
  );
}
