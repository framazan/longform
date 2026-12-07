import { useEffect, useRef, useState } from 'react';
import { useScrollProgress } from './scrollProgress';

type Sample = [seconds: number, possible: number, impossible: number, wedgePairDelta: number, clearPairDelta: number];
type Traces = {
  model: string;
  fps: number;
  frameCount: number;
  sheet: { columns: number; rows: number; aspect: number };
  samples: Sample[];
};
const media = import.meta.env.BASE_URL + 'media/';
const colors = { possible: '#a3def1', impossible: '#efb180' };
const left = 4;
const right = 230;
const top = 6;
const bottom = 62;

export function Expectation() {
  const stage = useRef<HTMLElement>(null);
  const p = useScrollProgress(stage, 1);
  const [traces, setTraces] = useState<Traces>();
  const [nearby, setNearby] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNearby(true);
      for (const name of ['possible', 'impossible']) {
        const image = new Image();
        image.src = media + 'meta-' + name + '.webp';
      }
      fetch(media + 'expectation.json', { signal: request.signal })
        .then((response) => {
          if (!response.ok) throw new Error('Prediction scores are unavailable.');
          return response.json() as Promise<Traces>;
        })
        .then(setTraces)
        .catch(() => { if (!request.signal.aborted) setUnavailable(true); });
    }, { rootMargin: '400px' });
    if (stage.current) observer.observe(stage.current);
    return () => {
      observer.disconnect();
      request.abort();
    };
  }, []);

  const { frameCount = 169, fps = 25, sheet = { columns: 8, rows: 22, aspect: 2.026 } } = traces ?? {};
  const duration = (frameCount - 1) / fps;
  const finalStep = frameCount * 2 - 1;
  const step = Math.round(p * finalStep);
  const impossible = step >= frameCount;
  const frame = impossible ? step - frameCount : step;
  const time = frame / fps;
  const name = impossible ? 'impossible' : 'possible';
  const samples = traces?.samples ?? [];
  const visibleSamples = impossible ? samples.filter(([seconds]) => Math.round(seconds * fps) <= frame) : [];
  const active = visibleSamples[visibleSamples.length - 1];
  const maxError = Math.max(.02, ...samples.flatMap((sample) => [Math.abs(sample[3]), Math.abs(sample[4])]));
  const mapX = (seconds: number) => left + (right - left) * seconds / duration;
  const mapY = (delta: number) => bottom - (bottom - top) * Math.abs(delta) / maxError;
  const cursorX = mapX(time);
  const firstSampleFrame = samples.length ? Math.round(samples[0][0] * fps) : 0;
  const baselineEndX = active ? mapX(Math.max(0, firstSampleFrame - 1) / fps) : cursorX;

  return <figure ref={stage} className="expectation" aria-label="Meta ramp experiments with measured V-JEPA 2 feature prediction error">
    <div className="expectation-content">
      <div className="expectation-film">
        <div className="expectation-frame" role="img"
          aria-label={impossible ? 'Two impossible ramp events, with a wedge on the left and without one on the right.' : 'Two possible ramp events, with a wedge on the left and without one on the right.'}
          style={{
            aspectRatio: sheet.aspect,
            backgroundImage: nearby ? 'url(' + media + 'meta-' + name + '.webp)' : undefined,
            backgroundSize: (sheet.columns * 100) + '% ' + (sheet.rows * 100) + '%',
            backgroundPosition: (frame % sheet.columns * 100 / (sheet.columns - 1)) + '% ' +
              (Math.floor(frame / sheet.columns) * 100 / (sheet.rows - 1)) + '%',
          }} />
        <div className="expectation-current" style={{ color: colors[name] }}>
          {impossible ? 'Impossible events' : 'Possible events'}
        </div>
      </div>
      <div>
        <div className="expectation-heading">error</div>
        <div className="expectation-plots">
          {([3, 4] as const).map((channel) => {
            const wedge = channel === 3;
            const points = [
              `${left},${bottom}`,
              `${baselineEndX},${bottom}`,
              ...visibleSamples.map((sample) => `${mapX(sample[0])},${mapY(sample[channel])}`),
            ].join(' ');
            return <svg key={channel} viewBox="0 0 234 68" role="img"
              aria-label={`${wedge ? 'Wedge' : 'Clear ramp'}: ${impossible ? 'absolute prediction error difference' : 'zero reference for possible events'}`}
              style={{ color: wedge ? colors.possible : colors.impossible }}>
              <path d={`M ${left} ${top} V ${bottom} H ${right}`} className="expectation-axis" />
              <line x1={cursorX} x2={cursorX} y1={top} y2={bottom} className="expectation-cursor" />
              <polyline points={points} className="expectation-line" />
              <circle cx={active ? mapX(active[0]) : cursorX} cy={active ? mapY(active[channel]) : bottom} r="2.5" fill="currentColor" />
            </svg>;
          })}
        </div>
        <span className="expectation-status" role="status">{unavailable ? 'Prediction scores could not load.' : ''}</span>
      </div>
    </div>
  </figure>;
}
