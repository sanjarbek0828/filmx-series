'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { IconClose, IconShareIos } from '@/components/Icons';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PwaContextValue {
  /** Brauzer o'rnatish oynasini ko'rsata oladi (Chrome, Edge, Android). */
  canInstall: boolean;
  /** iPhone/iPad Safari: o'rnatish faqat "Ulashish" menyusi orqali. */
  isIOS: boolean;
  isStandalone: boolean;
  install: () => Promise<void>;
}

const PwaContext = createContext<PwaContextValue>({
  canInstall: false,
  isIOS: false,
  isStandalone: false,
  install: async () => {},
});

export const usePwa = () => useContext(PwaContext);

const DISMISS_KEY = 'filmx_install_dismissed_at';
const DISMISS_DAYS = 14;
const BANNER_DELAY_MS = 20_000;

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at > 0 && Date.now() - at < DISMISS_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

export default function PwaProvider({ children }: { children: React.ReactNode }) {
  const deferred = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [offline, setOffline] = useState(false);
  const [bannerReady, setBannerReady] = useState(false);
  const [bannerHidden, setBannerHidden] = useState(true);

  // Service worker (faqat production'da; dev'da eski keshni tozalaydi)
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV === 'production') {
      const register = () => navigator.serviceWorker.register('/sw.js').catch((err) => console.error('FilmX service worker xatosi:', err));
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    } else {
      navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
      if ('caches' in window) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {});
    }
  }, []);

  // Online / offline
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    setOffline(!navigator.onLine);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // O'rnatish: brauzerning hodisasini ushlab turamiz va foydalanuvchi bosganda prompt() chaqiramiz.
  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(ios && !standalone);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferred.current = e as BeforeInstallPromptEvent;
      setCanInstall(true);
    };
    const onInstalled = () => {
      deferred.current = null;
      setCanInstall(false);
      setIsStandalone(true);
      setBannerHidden(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    const timer = window.setTimeout(() => setBannerReady(true), BANNER_DELAY_MS);
    setBannerHidden(recentlyDismissed());

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      window.clearTimeout(timer);
    };
  }, []);

  const install = useCallback(async () => {
    const evt = deferred.current;
    if (!evt) return;
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    // Hodisa faqat bir marta ishlatiladi.
    deferred.current = null;
    setCanInstall(false);
    if (outcome === 'dismissed') {
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    }
    setBannerHidden(true);
  }, []);

  const dismissBanner = () => {
    setBannerHidden(true);
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
  };

  const value = useMemo(() => ({ canInstall, isIOS, isStandalone, install }), [canInstall, isIOS, isStandalone, install]);
  const showBanner = bannerReady && !bannerHidden && !isStandalone && (canInstall || isIOS);

  return (
    <PwaContext.Provider value={value}>
      {children}

      {offline && (
        <div className="offline-bar" role="status">
          Internet yo&apos;q. Videolar ishlamaydi, ko&apos;rgan sahifalar ochiladi.
        </div>
      )}

      {showBanner && (
        <aside className="install-banner" role="dialog" aria-label="FilmX ilovasini o'rnatish">
          <img src="/icons/icon-192x192.png" alt="" width={44} height={44} />
          <div>
            <b>FilmX ilovasi</b>
            {canInstall ? (
              <small>Telefon yoki kompyuteringizga o&apos;rnating, brauzer ochmasdan kiring.</small>
            ) : (
              <small>
                Safari&apos;da <IconShareIos size={14} style={{ verticalAlign: '-2px' }} /> tugmasini bosing va &laquo;Bosh ekranga qo&apos;shish&raquo;ni tanlang.
              </small>
            )}
          </div>
          {canInstall && (
            <button type="button" className="btn btn-lamp btn-sm" onClick={install}>
              O&apos;rnatish
            </button>
          )}
          <button type="button" className="install-x" onClick={dismissBanner} aria-label="Yopish">
            <IconClose size={18} />
          </button>
        </aside>
      )}
    </PwaContext.Provider>
  );
}
