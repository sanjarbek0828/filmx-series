'use client';

import { useEffect, useState } from 'react';

interface PosterProps {
  src?: string;
  title: string;
  className?: string;
  priority?: boolean;
}

/** Poster rasmi. Yuklanmasa, nomning bosh harfi bilan toza zaxira ko'rinadi — buzuq rasm ikonkasi emas. */
export default function Poster({ src, title, className = '', priority = false }: PosterProps) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(src ? 'loading' : 'error');

  useEffect(() => {
    setState(src ? 'loading' : 'error');
  }, [src]);

  return (
    <div className={`poster ${state === 'loading' ? 'is-loading' : ''} ${className}`}>
      {src && state !== 'error' && (
        <img
          src={src}
          alt={title}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          ref={(el) => {
            // Rasm hydration'dan oldin yuklanib bo'lgan bo'lsa, onLoad ishlamaydi.
            if (el && el.complete) setState(el.naturalWidth > 0 ? 'ok' : 'error');
          }}
        />
      )}
      {state === 'error' && (
        <div className="poster-fallback" role="img" aria-label={title}>
          <b>{title.trim().charAt(0).toUpperCase() || 'F'}</b>
          <span>{title}</span>
        </div>
      )}
    </div>
  );
}
