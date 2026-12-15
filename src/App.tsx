import { lazy, Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import { Stage } from './story/Stage';
import { WordIntro } from './story/WordIntro';
import type { Scene } from './story/draw';
import { deck, story, title } from './story/copy';
import { Expectation } from './story/Expectation';
import { GenieBoatFootage, GenieLaterFootage } from './story/GenieFootage';
import { JepaDiagram } from './story/JepaDiagram';
import './story/story.css';
import watermelonVideoUrl from '../genie4__demo__watermelon__UI-no-disclaimer__16x9__261027.webm?url';

const Cabin = lazy(() => import('./story/Cabin'));
const PushDemo = lazy(() => import('./story/PushDemo'));

function Copy({ paragraphs }: { paragraphs: string[] }) {
  return <div className="copy">{paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>;
}

function StoryVideo() {
  const [paused, setPaused] = useState(true);
  return <div className="story-video-wrap genie-demo-video-wrap">
    <video
      className="story-video"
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
      aria-label="DeepMind Genie watermelon demo; click to pause or play"
    />
    {paused && <button
      type="button"
      className="story-video-play"
      aria-label="Play video"
      onClick={(event) => {
        const video = event.currentTarget.previousElementSibling as HTMLVideoElement | null;
        if (video) void video.play();
      }}
    ><span aria-hidden="true" /></button>}
  </div>;
}

function GenieScene() {
  return <Chapter id="genie" name="A World That Changes as You Move">
    <section className="genie-section">
      <div className="scroll-scene media-scene genie-intro-scene" data-scroll-scene>
        <div className="sticky-illustration"><div className="illustration-frame"><GenieBoatFootage /></div></div>
        <div className="beats">
          {story.genie.slice(0, 2).map((paragraph, index) => <div className="beat" key={index}><Copy paragraphs={[paragraph]} /></div>)}
        </div>
      </div>
      <div className="genie-section-copy genie-advanced-copy"><Copy paragraphs={[story.genie[2]]} /></div>
      <div className="genie-section-footage" data-scroll-scene><GenieLaterFootage /></div>
      <div className="genie-section-copy genie-section-conclusion"><Copy paragraphs={[story.genie[3]]} /></div>
      <StoryVideo />
      <div className="genie-section-copy genie-section-afterword"><Copy paragraphs={[story.genie[4]]} /></div>
    </section>
  </Chapter>;
}

function SurpriseScene() {
  return <Chapter id="surprise" name="The Bounce That Shouldn’t Happen">
    <section className="surprise-section">
      <div className="surprise-copy"><Copy paragraphs={story.surprise} /></div>
      <div className="surprise-scroll" data-scroll-scene>
        <div className="sticky-illustration"><div className="illustration-frame"><Expectation /></div></div>
        <div className="surprise-scroll-space" aria-hidden="true" />
      </div>
    </section>
  </Chapter>;
}

function Chapter({ id, name, children, className = '' }: {
  id: string; name: string; children: ReactNode; className?: string;
}) {
  const chapterHeadings: Record<string, string> = {
    marble: 'Generating Worlds',
    language: 'Understanding Physical Change',
    jepa: 'Learning to Predict the Future',
    surprise: 'The Measure of Physical Intelligence',
  };
  const heading = chapterHeadings[id];

  return <section
    id={id}
    className={'chapter ' + className}
    aria-labelledby={heading ? `${id}-title` : undefined}
    aria-label={heading ? undefined : name}
  >
    {heading && <h2 id={`${id}-title`} className="chapter-title">{heading}</h2>}
    {children}
  </section>;
}

function StoryScene({ scene, name, description, paragraphs, beats, className = '', visual }: {
  scene: Scene | 'genie' | 'jepa' | 'surprise'; name: string; description?: string;
  paragraphs: string[]; beats: number[]; className?: string; visual?: ReactNode;
}) {
  let offset = 0;
  return <Chapter id={scene} name={name}>
    <div className={'scroll-scene ' + className} data-scroll-scene>
      <div className="sticky-illustration"><div className="illustration-frame">
        {visual ?? <Stage scene={scene as Scene} description={description ?? name} />}
      </div></div>
      <div className="beats">
        {beats.map((size) => {
          const start = offset;
          offset += size;
          return <div className="beat" key={start}><Copy paragraphs={paragraphs.slice(start, offset)} /></div>;
        })}
      </div>
    </div>
  </Chapter>;
}

export function App() {
  return <main>
    <article aria-label={title}>
      <WordIntro title={title} subtitle={deck} />
      <header className="reading-section intro-copy"><Copy paragraphs={story.window} /></header>

      <Chapter id="marble" name="A Room You Can Walk Through" className="cabin-section">
        <div className="feature-intro"><Copy paragraphs={story.marble.slice(0, 1)} /></div>
        <div className="cabin-scroll-zone" data-scroll-scene>
          <div className="cabin-stage">
            <Suspense fallback={<div className="cabin-image"><Stage scene="doorway" description="A dark corridor." progress={0} /></div>}><Cabin /></Suspense>
          </div>
          <div className="cabin-copy"><Copy paragraphs={story.marble.slice(1)} /></div>
        </div>
      </Chapter>

      <GenieScene />

      <StoryScene scene="language" name="Advice and Action" description="A cup approaches the edge. Three possible reaches lead to different contacts, and one gripper closes around the cup." paragraphs={story.language.slice(0, 4)} beats={[1, 1, 1, 1]} />
      <div className="reading-section"><Copy paragraphs={[story.language[4]]} /></div>

      <StoryScene scene="jepa" name="Inside a JEPA" visual={<JepaDiagram />} paragraphs={story.assembly} beats={[1, 1, 1, 1, 1]} className="technical-scene media-scene" />

      <SurpriseScene />

      <Chapter id="push" name="A Problem You Can Move" className="feature push-section">
        <Copy paragraphs={story.push.slice(0, 1)} />
        <Suspense fallback={<div className="push-board" />}><PushDemo /></Suspense>
        <Copy paragraphs={story.push.slice(1)} />
      </Chapter>

      <Chapter id="street" name="Watching Before Acting" className="reading-section"><Copy paragraphs={story.driving} /></Chapter>
    </article>
  </main>;
}
