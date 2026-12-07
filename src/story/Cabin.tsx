import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Stage } from './Stage';

const Viewer = lazy(() => import('./CabinViewer'));
const trailer = 'https://wlt-ai-cdn.art/spark-2.0/260413/videos/spaceship_1.mp4';
const viewerUrl = 'https://wlt-ai-cdn.art/spark-2.0/260413/explore.html?showHelp=true&startPos=0%2C6.5%2C0&url=https%3A%2F%2Fwlt-ai-cdn.art%2Fspark-2.0%2Frad%2Fspaceship-lod.rad';

export default function Cabin() {
  const video = useRef<HTMLVideoElement>(null);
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
    if (!element) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    let frame = 0;
    const section = element.closest<HTMLElement>('[data-scroll-scene]');
    function scrub() {
      frame = 0;
      if (!element || !near || open || !Number.isFinite(element.duration)) return;
      const bounds = section?.getBoundingClientRect();
      const progress = bounds ? Math.min(1, Math.max(0, (innerHeight * .46 - bounds.top) / (bounds.height * .76))) : 0;
      const time = reduced.matches ? 2 : .35 + 9.6 * progress;
      if (Math.abs(element.currentTime - time) > .16) element.currentTime = time;
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(scrub); }
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) {
        if (!element.getAttribute('src')) element.src = trailer;
        schedule();
      }
    }, { rootMargin: '300px' });
    observer.observe(element);
    addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', schedule);
    element.addEventListener('loadedmetadata', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      reduced.removeEventListener('change', schedule);
      element.removeEventListener('loadedmetadata', schedule);
    };
  }, [open]);

  return <figure className="cabin demo-figure">
    <div className="cabin-image">
      <div className="cabin-fallback"><Stage scene="doorway" description="An illustrated doorway leading into a dark corridor." /></div>
      <video ref={video} muted playsInline preload="metadata" className={videoReady && !ready ? 'preview-ready' : ''}
        tabIndex={-1} aria-hidden="true" onLoadedData={() => setVideoReady(true)} />
      {open && <div className={ready ? 'cabin-live cabin-live-ready' : 'cabin-live'}>
        <Suspense fallback={null}><Viewer active={ready} onReady={onReady} onFailure={onFailure} /></Suspense>
      </div>}
    </div>
    <div className="demo-controls">
      {failed ? <a className="action-button" href={viewerUrl} target="_blank" rel="noreferrer">Open public viewer</a> :
        <button type="button" className="action-button" onClick={() => {
          setOpen(!open);
          setReady(false);
        }}>{open ? 'Close viewer' : 'Explore the cabin'}</button>}
      {open && ready && <span className="cabin-instructions">Arrow keys to move. Drag to look.</span>}
      {open && !ready && <span className="demo-status" role="status">Loading the cabin…</span>}
    </div>
  </figure>;
}
