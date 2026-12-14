import { useEffect, useState, type RefObject } from 'react';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function useScrollProgress(ref: RefObject<HTMLElement>, still: number, scrollThrough = false, fromInitialPosition: boolean | number = false) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const stage = ref.current;
    const section = scrollThrough ? stage : stage?.closest<HTMLElement>('[data-scroll-scene]');
    if (!stage || !section) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;

    function update() {
      frame = 0;
      if (!stage || !section) return;
      const { top, height } = section.getBoundingClientRect();
      const stickyHeight = stage.closest<HTMLElement>('.sticky-illustration')?.offsetHeight ?? innerHeight;
      const start = scrollThrough ? innerHeight : innerHeight * .16;
      const range = scrollThrough ? height + innerHeight : height - stickyHeight * .78;
      const initialDistance = typeof fromInitialPosition === 'number' ? innerHeight * fromInitialPosition : height;
      const value = preference.matches ? still : fromInitialPosition
        ? clamp(-top / Math.max(1, initialDistance))
        : clamp((start - top) / Math.max(1, range));
      setProgress(Math.round(value * 500) / 500);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function scroll() {
      if (visible) schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    }, { rootMargin: '200px' });
    const resize = new ResizeObserver(schedule);
    resize.observe(section);
    observer.observe(stage);
    addEventListener('scroll', scroll, { passive: true });
    preference.addEventListener('change', schedule);
    return () => {
      observer.disconnect();
      resize.disconnect();
      removeEventListener('scroll', scroll);
      preference.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
    };
  }, [ref, still, scrollThrough, fromInitialPosition]);
  return progress;
}

export function ease(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}
