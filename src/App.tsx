import { lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Stage } from './story/Stage';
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

function Chapter({ id, name, children, className = '' }: {
  id: string; name: string; children: ReactNode; className?: string;
}) {
  return <section className={'chapter ' + className} aria-labelledby={id}>
    <h2 id={id} className="chapter-title">{name}</h2>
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
      <header className="hero">
        <div className="hero-art"><Stage scene="hero" description="An amber ball suspended just before a blue glass window." progress={0} /></div>
        <div className="hero-copy">
          <h1>{title}</h1>
          <p>{deck}</p>
        </div>
      </header>

      <StoryScene scene="window" name="A ball and three futures" description="A ball approaches a window. An open window lets it pass. A closed window sends it back or cracks." paragraphs={story.window} beats={[2, 2, 2]} />

      <Chapter id="marble" name="A Room You Can Walk Through" className="cabin-section">
        <div className="feature-intro"><Copy paragraphs={story.marble.slice(0, 1)} /></div>
        <div className="cabin-scroll-zone" data-scroll-scene>
          <div className="cabin-stage">
            <Suspense fallback={<div className="cabin-image"><Stage scene="doorway" description="A dark corridor." progress={0} /></div>}><Cabin /></Suspense>
          </div>
          <div className="cabin-copy"><Copy paragraphs={story.marble.slice(1)} /></div>
        </div>
      </Chapter>

      <StoryScene scene="genie" name="A World That Changes as You Move" visual={<GenieFootage />} paragraphs={story.genie} beats={[1, 2, 1, 1, 3]} className="media-scene" />

      <StoryScene scene="language" name="Advice and Action" description="A cup approaches the edge. Three possible reaches lead to different contacts, and one gripper closes around the cup." paragraphs={story.language} beats={[2, 2, 2, 2]} />

      <Chapter id="simulation" name="When a Simulator Is Enough" className="reading-section">
        <Copy paragraphs={story.simulation} />
      </Chapter>

      <StoryScene scene="pool" name="What to Keep From a Picture" description="A pool shot freezes before contact. A grid highlights the ball positions and direction of motion. Two simplified views show the predicted and observed table states." paragraphs={story.pool} beats={[1, 1, 2]} />

      <StoryScene scene="jepa" name="Inside a JEPA" visual={<JepaDiagram />} paragraphs={story.assembly} beats={[1, 1, 1, 1, 1, 2, 2]} className="technical-scene media-scene" />

      <StoryScene scene="plan" name="Choosing a Move" description="Two possible strikes take the ball in different directions. The one toward a pocket is chosen and played." paragraphs={story.planning} beats={[1, 1, 2]} />

      <StoryScene scene="surprise" name="The Bounce That Shouldn’t Happen" visual={<Expectation />} paragraphs={story.surprise} beats={[1, 1, 1, 1, 3]} className="technical-scene media-scene" />

      <StoryScene scene="street" name="Watching Before Acting" description="A cyclist disappears behind a parked van and reappears on the other side, illustrating a temporary occlusion." paragraphs={story.driving} beats={[1, 1, 2]} />

      <Chapter id="push" name="A Problem You Can Move" className="feature push-section">
        <Copy paragraphs={story.push.slice(0, 1)} />
        <Suspense fallback={<div className="push-board" />}><PushDemo /></Suspense>
        <Copy paragraphs={story.push.slice(1)} />
      </Chapter>

      <StoryScene scene="robot" name="What AMI Labs Is Betting On" description="A gripper approaches a cup. Two dashed paths illustrate small errors growing over time." paragraphs={story.ami} beats={[2, 2, 3]} />

      <Chapter id="evaluation" name="When the Setup Changes" className="reading-section">
        <Copy paragraphs={story.evaluation} />
      </Chapter>

      <section className="ending" data-scroll-scene aria-label="Return to the window">
        <div className="ending-art"><Stage scene="ending" description="The ball passes through the already open window." /></div>
        <Copy paragraphs={story.ending} />
      </section>
    </article>
  </main>;
}
