'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IconChevronLeft, IconChevronRight } from '@/components/Icons';

/** Gorizontal kartochkalar lentasi: barmoq bilan suriladi, kompyuterda strelka tugmalari bor. */
export default function Rail({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <div className="rail-wrap">
      <button type="button" className="rail-arrow prev" hidden={edge.start} onClick={() => scrollBy(-1)} aria-label={`${label}: orqaga`}>
        <IconChevronLeft />
      </button>
      <div className="rail" ref={ref} onScroll={update} role="group" aria-label={label}>
        {children}
      </div>
      <button type="button" className="rail-arrow next" hidden={edge.end} onClick={() => scrollBy(1)} aria-label={`${label}: oldinga`}>
        <IconChevronRight />
      </button>
    </div>
  );
}
