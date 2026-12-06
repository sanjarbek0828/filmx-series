'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { MediaItem } from '@/types';
import { useWatchHistory } from '@/hooks/useWatchHistory';
import { useFavorites } from '@/hooks/useFavorites';
import { IconCheck, IconExpand, IconHeart, IconMoon, IconPip, IconRefresh, IconShare } from '@/components/Icons';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title: string;
  episodeId?: string;
  episodeTitle?: string;
  onEnded?: () => void;
  nextEpisodeTitle?: string;
  mediaItem: MediaItem;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SAVE_EVERY_MS = 5000;

export default function VideoPlayer({ src, poster, title, episodeId, episodeTitle, onEnded, nextEpisodeTitle, mediaItem }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const lastSave = useRef(0);
  const { recordProgress, markAsWatched, isWatched, getProgress } = useWatchHistory();
  const { isFavorite, toggleFavorite, isLoaded: favLoaded } = useFavorites();

  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [wide, setWide] = useState(false);
  const [cinema, setCinema] = useState(false);
  const [hud, setHud] = useState<{ text: string; side: 'left' | 'right' | 'center' } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [nextIn, setNextIn] = useState<number | null>(null);
  const [sleepLeft, setSleepLeft] = useState<number | null>(null);
  const hudTimer = useRef<number>(0);
  const toastTimer = useRef<number>(0);

  const watched = isWatched(mediaItem.id);
  const favorited = favLoaded && isFavorite(mediaItem.id);

  const showHud = useCallback((text: string, side: 'left' | 'right' | 'center' = 'center') => {
    window.clearTimeout(hudTimer.current);
    setHud({ text, side });
    hudTimer.current = window.setTimeout(() => setHud(null), 900);
  }, []);

  const showToast = useCallback((msg: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Manba o'zgarganda (boshqa qism / kino) holatni tiklaymiz.
  useEffect(() => {
    setFailed(false);
    setNextIn(null);
    lastSave.current = 0;
  }, [src]);

  // SSR bilan kelgan <video> xatosi hydration'dan oldin bo'lib o'tgan bo'lishi mumkin — shuni ushlaymiz.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.error) { setFailed(true); return; }
    // Hech narsa yuklanmayotgan bo'lsa (NETWORK_NO_SOURCE) yoki 20 soniyada metadata kelmasa, xato deb hisoblaymiz.
    const t = window.setTimeout(() => {
      if (videoRef.current && videoRef.current.readyState === 0 && videoRef.current.networkState !== 2) setFailed(true);
    }, 20000);
    return () => window.clearTimeout(t);
  }, [src, attempt]);

  // Keyingi qismga avtomatik o'tish hisoblagichi
  useEffect(() => {
    if (nextIn === null) return;
    if (nextIn <= 0) {
      setNextIn(null);
      onEnded?.();
      return;
    }
    const t = window.setTimeout(() => setNextIn((n) => (n === null ? null : n - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [nextIn, onEnded]);

  // Uyqu taymeri
  useEffect(() => {
    if (sleepLeft === null) return;
    if (sleepLeft <= 0) {
      videoRef.current?.pause();
      setSleepLeft(null);
      showToast('Taymer tugadi, video to\'xtatildi');
      return;
    }
    const t = window.setTimeout(() => setSleepLeft((s) => (s === null ? null : s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [sleepLeft, showToast]);

  // Saqlangan joydan davom ettirish
  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = speed;
    const saved = getProgress(mediaItem.id);
    const sameEpisode = !episodeId || !saved?.episodeId || saved.episodeId === episodeId;
    if (saved && sameEpisode && saved.progressPercent > 2 && saved.progressPercent < 95 && saved.currentTime < v.duration - 5) {
      v.currentTime = saved.currentTime;
      showToast('Oxirgi to\'xtagan joyingizdan davom etmoqda');
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const now = Date.now();
    if (now - lastSave.current < SAVE_EVERY_MS) return;
    lastSave.current = now;
    recordProgress(mediaItem, v.currentTime, v.duration, episodeId, episodeTitle);
  };

  const handlePause = () => {
    const v = videoRef.current;
    if (v && v.duration && !v.ended) recordProgress(mediaItem, v.currentTime, v.duration, episodeId, episodeTitle);
  };

  const handleEnded = () => {
    markAsWatched(mediaItem, episodeId, episodeTitle);
    if (nextEpisodeTitle) setNextIn(5);
  };

  const skip = (seconds: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || Infinity, v.currentTime + seconds));
    showHud(seconds > 0 ? `+${seconds} s` : `${seconds} s`, seconds > 0 ? 'right' : 'left');
  };

  const togglePip = async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch {
      showToast('Bu brauzerda kichik oyna rejimi yo\'q');
    }
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else frameRef.current?.requestFullscreen?.();
  };

  const changeSpeed = (s: number) => {
    setSpeed(s);
    if (videoRef.current) videoRef.current.playbackRate = s;
    showHud(`${s}x`);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast('Havola nusxalandi');
      }
    } catch {
      /* foydalanuvchi bekor qildi */
    }
  };

  const retry = () => {
    setFailed(false);
    setAttempt((a) => a + 1);
  };

  // Klaviatura
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const v = videoRef.current;
      if (!v) return;
      const active = Boolean(document.fullscreenElement) || Boolean(frameRef.current?.matches(':hover')) || Boolean(frameRef.current?.contains(document.activeElement));

      switch (e.key) {
        case ' ':
        case 'k':
          if (!active) return;
          e.preventDefault();
          if (v.paused) { v.play().catch(() => {}); showHud('Ijro'); } else { v.pause(); showHud('Pauza'); }
          break;
        case 'f': e.preventDefault(); toggleFullscreen(); break;
        case 'm': e.preventDefault(); v.muted = !v.muted; showHud(v.muted ? 'Ovoz o\'chiq' : 'Ovoz yoqiq'); break;
        case 'p': e.preventDefault(); togglePip(); break;
        case 'ArrowLeft': if (!active) return; e.preventDefault(); skip(-10); break;
        case 'ArrowRight': if (!active) return; e.preventDefault(); skip(10); break;
        case 'ArrowUp': if (!active) return; e.preventDefault(); v.volume = Math.min(1, +(v.volume + 0.1).toFixed(1)); showHud(`Ovoz ${Math.round(v.volume * 100)}%`); break;
        case 'ArrowDown': if (!active) return; e.preventDefault(); v.volume = Math.max(0, +(v.volume - 0.1).toFixed(1)); showHud(`Ovoz ${Math.round(v.volume * 100)}%`); break;
        case 'Escape': setCinema(false); break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    if (x < 0.33) skip(-10);
    else if (x > 0.67) skip(10);
    else toggleFullscreen();
  };

  return (
    <>
      {cinema && <div className="cinema-dim" onClick={() => setCinema(false)} aria-hidden="true" />}

      <div className={`player-shell ${wide ? 'is-wide' : ''} ${cinema ? 'is-cinema' : ''}`}>
        <div className="player-frame" ref={frameRef} onDoubleClick={onDoubleClick}>
          <video
            key={`${src}-${attempt}`}
            ref={videoRef}
            src={src}
            poster={poster}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onPause={handlePause}
            onEnded={handleEnded}
            onError={() => setFailed(true)}
            onStalled={() => undefined}
          />

          {hud && <div className={`player-hud ${hud.side === 'center' ? '' : hud.side}`}>{hud.text}</div>}

          {failed && (
            <div className="player-overlay" role="alert">
              <h3>Video yuklanmadi</h3>
              <p>
                Video fayli joylashgan server javob bermayapti yoki fayl o&apos;chirilgan. Internetni tekshirib, qayta urinib ko&apos;ring.
                {nextEpisodeTitle ? ' Boshqa qismni ham tanlashingiz mumkin.' : ''}
              </p>
              <div className="state-actions">
                <button type="button" className="btn btn-lamp btn-sm" onClick={retry}>
                  <IconRefresh size={16} />
                  Qayta urinish
                </button>
                {onEnded && nextEpisodeTitle && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={onEnded}>
                    Keyingi qism
                  </button>
                )}
              </div>
            </div>
          )}

          {nextIn !== null && (
            <div className="player-overlay">
              <p>Keyingi qism</p>
              <h3>{nextEpisodeTitle}</h3>
              <div className="count" aria-live="polite">{nextIn}</div>
              <div className="state-actions">
                <button type="button" className="btn btn-lamp btn-sm" onClick={() => { setNextIn(null); onEnded?.(); }}>
                  Hozir boshlash
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNextIn(null)}>
                  Bekor qilish
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="toolbar" role="toolbar" aria-label="Pleyer boshqaruvi">
          <label className="sr-only" htmlFor="speed">Tezlik</label>
          <select id="speed" className="tool" value={speed} onChange={(e) => changeSpeed(Number(e.target.value))} title="Ijro tezligi">
            {SPEEDS.map((s) => (<option key={s} value={s}>{s}x tezlik</option>))}
          </select>

          <button type="button" className="tool" onClick={() => skip(-10)} title="10 soniya orqaga (←)">−10 s</button>
          <button type="button" className="tool" onClick={() => skip(10)} title="10 soniya oldinga (→)">+10 s</button>

          <button type="button" className="tool" onClick={togglePip} title="Kichik oyna (P)">
            <IconPip size={18} /><span>Kichik oyna</span>
          </button>
          <button type="button" className="tool" aria-pressed={wide} onClick={() => setWide((w) => !w)} title="Keng ekran">
            <IconExpand size={18} /><span>Keng ekran</span>
          </button>
          <button type="button" className="tool" aria-pressed={cinema} onClick={() => setCinema((c) => !c)} title="Atrofni qoraytirish">
            <IconMoon size={18} /><span>Kino zali</span>
          </button>

          <span className="toolbar-spacer" />

          <select
            className="tool"
            aria-label="O'chirish taymeri"
            value={sleepLeft === null ? '' : 'on'}
            onChange={(e) => {
              const v = e.target.value;
              if (!v) { setSleepLeft(null); showToast('Taymer o\'chirildi'); }
              else { setSleepLeft(Number(v) * 60); showToast(`${v} daqiqadan keyin to'xtaydi`); }
            }}
          >
            <option value="">{sleepLeft === null ? 'Taymer yo\'q' : `Taymer: ${Math.ceil(sleepLeft / 60)} daq`}</option>
            <option value="15">15 daqiqa</option>
            <option value="30">30 daqiqa</option>
            <option value="60">60 daqiqa</option>
            {sleepLeft !== null && <option value="">O&apos;chirish</option>}
          </select>

          <button type="button" className="tool fav" aria-pressed={favorited} onClick={() => toggleFavorite(mediaItem)}>
            <IconHeart size={18} filled={favorited} /><span>{favorited ? 'Sevimlilarda' : 'Sevimlilarga'}</span>
          </button>
          <button
            type="button"
            className="tool"
            aria-pressed={watched}
            onClick={() => { markAsWatched(mediaItem, episodeId, episodeTitle); showToast('Ko\'rilgan deb belgilandi'); }}
          >
            <IconCheck size={18} /><span>{watched ? 'Ko\'rilgan' : 'Ko\'rildi'}</span>
          </button>
          <button type="button" className="tool keep" onClick={share}>
            <IconShare size={18} /><span>Ulashish</span>
          </button>
        </div>

        <p className="hotkeys">
          Klaviatura: <kbd>Space</kbd> ijro, <kbd>←</kbd><kbd>→</kbd> ±10 s, <kbd>↑</kbd><kbd>↓</kbd> ovoz, <kbd>F</kbd> to&apos;liq ekran, <kbd>M</kbd> ovoz o&apos;chirish, <kbd>P</kbd> kichik oyna
        </p>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
