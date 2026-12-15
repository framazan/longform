import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Stage } from './story/Stage';
import { GenieBoatFootage, GenieLaterFootage } from './story/GenieFootage';
import { JepaDiagram } from './story/JepaDiagram';
import { Expectation } from './story/Expectation';
import { WordIntro } from './story/WordIntro';
import { deck, title } from './story/copy';
import { hasSlideText, slideText } from './story/slideText';
import amiLabsUrl from '../ami labs.png?url';
import watermelonVideoUrl from '../genie4__demo__watermelon__UI-no-disclaimer__16x9__261027.webm?url';
import './story/story.css';
import './slides.css';

const PushDemo = lazy(() => import('./story/PushDemo'));
const Cabin = lazy(() => import('./story/Cabin'));

type VisualSlide = { id: keyof typeof slideText; visual: ReactNode; className?: string };
type Slide = VisualSlide | { id: string; text: string } | { id: string; image: string };

function MarbleVideo() {
  const [paused, setPaused] = useState(false);
  return <div className="slides-marble-video-wrap">
    <video
      className="slides-marble-video"
      src={watermelonVideoUrl}
      autoPlay
      muted
      loop
      playsInline
      onClick={(event) => {
        const video = event.currentTarget;
        if (video.paused) void video.play();
        else video.pause();
      }}
      onPlay={() => setPaused(false)}
      onPause={() => setPaused(true)}
      aria-label="DeepMind marble bust and watermelon demo; click to pause or play"
    />
    {paused && <button type="button" className="slides-marble-video-play" aria-label="Play video" onClick={(event) => {
      const video = event.currentTarget.previousElementSibling as HTMLVideoElement | null;
      if (video) void video.play();
    }}><span aria-hidden="true" /></button>}
  </div>;
}

export function Slides() {
  const [current, setCurrent] = useState(0);
  const visuals: VisualSlide[] = [
    { id: 'title', className: 'slides-title-slide', visual: <WordIntro title={title} subtitle={deck} holdAtEnd showSubtitle={false} /> },
    { id: 'room', className: 'slides-room', visual: <Suspense fallback={<div className="cabin-image" />}><Cabin /></Suspense> },
    { id: 'river', visual: <GenieBoatFootage /> },
    { id: 'genie-footage', className: 'slides-genie-footage', visual: <GenieLaterFootage slideMode /> },
    { id: 'marble-video', className: 'slides-marble-video-slide', visual: <MarbleVideo /> },
    { id: 'language', visual: <Stage scene="language" description="" /> },
    { id: 'jepa', visual: <JepaDiagram /> },
    { id: 'expectation', visual: <Expectation /> },
    { id: 'push', className: 'slides-push', visual: <Suspense fallback={<div className="push-board" />}><PushDemo /></Suspense> },
  ];
  const slides: Slide[] = [...visuals.flatMap((visual) => {
    const copy = slideText[visual.id];
    const before: Slide[] = hasSlideText(copy.before) ? [{ id: `${visual.id}-before`, text: copy.before }] : [];
    const after: Slide[] = hasSlideText(copy.after) ? [{ id: `${visual.id}-after`, text: copy.after }] : [];
    return [...before, visual, ...after];
  }), { id: 'ami-labs', image: amiLabsUrl }];

  const goTo = useCallback((index: number) => {
    const next = Math.max(0, Math.min(slides.length - 1, index));
    setCurrent(next);
    window.scrollTo(0, 0);
  }, [slides.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); goTo(current + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(current - 1); }
    };
    addEventListener('keydown', onKeyDown);
    return () => { removeEventListener('keydown', onKeyDown); };
  }, [current, goTo]);

  return <main className="slides-page">
    <button className="slides-hit slides-hit-left" aria-label="Previous slide" onClick={() => goTo(current - 1)} disabled={current === 0} />
    <button className="slides-hit slides-hit-right" aria-label="Next slide" onClick={() => goTo(current + 1)} disabled={current === slides.length - 1} />
    {slides.map((slide, index) => index === current && <section key={slide.id} className={`slides-slide ${'text' in slide ? 'slides-text-slide' : 'image' in slide ? 'slides-image-slide' : slide.className ?? ''}`} data-scroll-scene aria-label={`Slide ${index + 1}`}>
      {'text' in slide ? <div className="slides-text-content">{slide.text}</div> : 'image' in slide ? <img className="slides-final-image" src={slide.image} alt="AMI Labs" /> : slide.id === 'title' ? slide.visual : slide.id === 'room' ? <div className="slides-cabin-scroll cabin-scroll-zone" data-scroll-scene>
        <div className="cabin-stage">{slide.visual}</div>
      </div> : slide.id === 'genie-footage' ? <div className="slides-genie-flow">{slide.visual}</div> : slide.id === 'marble-video' ? <div className="slides-marble-stage">{slide.visual}</div> : <>
        <div className="slides-sticky"><div className="slides-visual">{slide.visual}</div></div>
        <div className="slides-scroll-space" aria-hidden="true" />
      </>}
    </section>)}
  </main>;
}
