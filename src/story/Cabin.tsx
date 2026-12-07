import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Stage } from './Stage';
import { ease } from './scrollProgress';

const Viewer = lazy(() => import('./CabinViewer'));
const trailer = 'https://wlt-ai-cdn.art/spark-2.0/260413/videos/spaceship_1.mp4';
const viewerUrl = 'https://wlt-ai-cdn.art/spark-2.0/260413/explore.html?showHelp=true&startPos=0%2C6.5%2C0&url=https%3A%2F%2Fwlt-ai-cdn.art%2Fspark-2.0%2Frad%2Fspaceship-lod.rad';

export default function Cabin() {
  const video = useRef<HTMLVideoElement>(null);
  const cabin = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => { setOpen(false); setFailed(true); }, []);

  useEffect(() => {
    if (!open || ready) return;
    const timeout = window.setTimeout(onFailure, 20000);
    return () => clearTimeout(timeout);
  }, [open, ready, onFailure]);

  useEffect(() => {
    const element = video.current;
    const figure = cabin.current;
    const section = figure?.closest<HTMLElement>('.cabin-scroll-zone');
    if (!element || !figure || !section) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let lastSeek = -1;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !element.getAttribute('src')) element.src = trailer;
      schedule();
    });

    function updateScene() {
      frame = 0;
      if (!element || !figure || !section || !visible) return;
      const scroll = -section.getBoundingClientRect().top / Math.max(1, figure.offsetHeight);
      const behindText = Math.max(0, scroll - 2);
      const dim = reduced.matches ? 0 : ease(behindText / .6);
      figure.style.setProperty('--cabin-dim', String(dim));
      if (open || element.seeking || !Number.isFinite(element.duration)) return;

      // Continue along the same camera path, covering less footage per screen
      // as the reader moves into the text. Both parts meet at the same speed.
      const intro = Math.min(2, Math.max(0, scroll)) * .32;
      const reading = .28 * (1 - Math.exp(-behindText * (.32 / .28)));
      const progress = reduced.matches ? .15 : .02 + intro + reading;
      const time = element.duration * progress;
      if (Math.abs(lastSeek - time) >= 1 / 60 && Math.abs(element.currentTime - time) >= 1 / 60) {
        lastSeek = time;
        element.currentTime = time;
      }
    }

    function schedule() { if (!frame) frame = requestAnimationFrame(updateScene); }
    observer.observe(figure);
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    element.addEventListener('loadedmetadata', schedule);
    element.addEventListener('seeked', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
      element.removeEventListener('loadedmetadata', schedule);
      element.removeEventListener('seeked', schedule);
    };
  }, [open]);

  return <figure ref={cabin} className="cabin">
    <div className="cabin-image">
      <div className="cabin-fallback"><Stage scene="doorway" description="An illustrated doorway leading into a dark corridor." progress={0} /></div>
      <video ref={video} muted playsInline preload="metadata" className={videoReady && !ready ? 'preview-ready' : ''}
        tabIndex={-1} aria-hidden="true" onLoadedData={() => setVideoReady(true)} />
      {open && <div className={ready ? 'cabin-live cabin-live-ready' : 'cabin-live'}>
        <Suspense fallback={null}><Viewer active={ready} onReady={onReady} onFailure={onFailure} /></Suspense>
      </div>}
    </div>
    <div className="demo-controls cabin-controls">
      {failed ? <a className="action-button" href={viewerUrl} target="_blank" rel="noreferrer">Open public viewer</a> :
        <button type="button" className="action-button" onClick={() => {
          setOpen(!open);
          setReady(false);
        }}>{open ? 'Close viewer' : 'Explore the cabin yourself'}</button>}
      {open && ready && <span className="cabin-instructions">Arrow keys to move. Drag to look.</span>}
      {open && !ready && <span className="demo-status" role="status">Loading the cabin…</span>}
    </div>
  </figure>;
}
