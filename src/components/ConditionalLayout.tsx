'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';

export default function ConditionalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only">Asosiy kontentga o&apos;tish</a>
      <Navbar />
      <main id="main" style={{ minHeight: '70vh' }}>{children}</main>
      <Footer />
      <MobileBottomNav />
    </>
  );
}
