import { useEffect, useRef } from 'react';
import { drawScene, type Scene } from './draw';

const stills: Partial<Record<Scene, number>> = { ending: .41 };

export function Stage({ scene, description, progress }: { scene: Scene; description: string; progress?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !context) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const section = canvas.closest<HTMLElement>('[data-scroll-scene]');
    let active = false;
    let frame = 0;
    let width = 0;
    let height = 0;
    let lastProgress = -1;

    function paint() {
      frame = 0;
      if (!canvas || !context || !width || !height) return;
      const bounds = section?.getBoundingClientRect();
      const stickyHeight = canvas.parentElement?.parentElement?.offsetHeight ?? innerHeight;
      const value = progress ?? (reduced.matches ? stills[scene] ?? .72 : bounds
        ? Math.max(0, Math.min(1, (innerHeight * .15 - bounds.top) / Math.max(1, bounds.height - stickyHeight * .75)))
        : 0);
      if (lastProgress === value) return;
      lastProgress = value;
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      drawScene(context, scene, width, height, value);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function onScroll() {
      if (active && section && !reduced.matches) schedule();
    }

    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      const ratio = Math.min(devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      lastProgress = -1;
      schedule();
    });
    const visibility = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) schedule();
    }, { rootMargin: '120px' });
    resize.observe(canvas);
    visibility.observe(canvas);
    addEventListener('scroll', onScroll, { passive: true });
    reduced.addEventListener('change', schedule);
    return () => {
      visibility.disconnect();
      resize.disconnect();
      removeEventListener('scroll', onScroll);
      reduced.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
    };
  }, [scene, progress]);

  return <canvas ref={canvasRef} className="stage-canvas" role="img" aria-label={description} />;
}
