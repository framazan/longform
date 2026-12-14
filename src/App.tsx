import { lazy, Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import { Stage } from './story/Stage';
import { WordIntro } from './story/WordIntro';
import type { Scene } from './story/draw';
import { deck, story, title } from './story/copy';
import { Expectation } from './story/Expectation';
import { GenieFootage } from './story/GenieFootage';
import { JepaDiagram } from './story/JepaDiagram';
import './story/story.css';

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
      src="/genie4__demo__watermelon__UI-no-disclaimer__16x9__261027.webm"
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
    <section className="genie-section" data-scroll-scene>
      <div className="genie-section-copy"><Copy paragraphs={story.genie.slice(0, 3)} /></div>
      <div className="genie-section-footage"><GenieFootage /></div>
      <div className="genie-section-copy genie-section-conclusion"><Copy paragraphs={[story.genie[3]]} /></div>
      <StoryVideo />
      <div className="genie-section-copy genie-section-afterword"><Copy paragraphs={[story.genie[4]]} /></div>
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

      <StoryScene scene="language" name="Advice and Action" description="A cup approaches the edge. Three possible reaches lead to different contacts, and one gripper closes around the cup." paragraphs={story.language} beats={[1, 1, 1, 1]} />

      <Chapter id="simulation" name="When a Simulator Is Enough" className="reading-section">
        <Copy paragraphs={story.simulation} />
      </Chapter>

      <StoryScene scene="pool" name="What to Keep From a Picture" description="A pool shot freezes before contact. A grid highlights the ball positions and direction of motion. Two simplified views show the predicted and observed table states." paragraphs={story.pool} beats={[1, 1, 1]} />

      <StoryScene scene="jepa" name="Inside a JEPA" visual={<JepaDiagram />} paragraphs={story.assembly} beats={[1, 1, 1, 1, 1]} className="technical-scene media-scene" />

      <StoryScene scene="plan" name="Choosing a Move" description="Two possible strikes take the ball in different directions. The one toward a pocket is chosen and played." paragraphs={story.planning} beats={[1, 1]} />

      <StoryScene scene="surprise" name="The Bounce That Shouldn’t Happen" visual={<Expectation />} paragraphs={story.surprise} beats={[1, 1, 1, 1, 1]} className="technical-scene media-scene" />

      <Chapter id="street" name="Watching Before Acting" className="reading-section"><Copy paragraphs={story.driving} /></Chapter>

      <Chapter id="push" name="A Problem You Can Move" className="feature push-section">
        <Copy paragraphs={story.push.slice(0, 1)} />
        <Suspense fallback={<div className="push-board" />}><PushDemo /></Suspense>
        <Copy paragraphs={story.push.slice(1)} />
      </Chapter>

      <StoryScene scene="robot" name="What AMI Labs Is Betting On" description="A gripper approaches a cup. Two dashed paths illustrate small errors growing over time." paragraphs={story.ami} beats={[1, 1, 2]} />

      <Chapter id="evaluation" name="When the Setup Changes" className="reading-section">
        <Copy paragraphs={story.evaluation} />
      </Chapter>

      <Chapter id="ending" name="The Forecast Is Only the Start" className="reading-section"><Copy paragraphs={story.ending} /></Chapter>
    </article>
  </main>;
}
