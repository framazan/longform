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
const left = 56;
const right = 452;
const top = 15;
const bottom = 116;

function limits(samples: Sample[]) {
  const extent = Math.max(.02, Math.ceil(Math.max(0, ...samples.flatMap((sample) => [Math.abs(sample[3]), Math.abs(sample[4])])) / .01) * .01);
  return { low: -extent, high: extent };
}

export function Expectation() {
  const stage = useRef<HTMLElement>(null);
  const p = useScrollProgress(stage, 1);
  const [manualFrame, setManualFrame] = useState<number>();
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
  const step = manualFrame ?? Math.round(p * finalStep);
  const impossible = step >= frameCount;
  const frame = impossible ? step - frameCount : step;
  const time = frame / fps;
  const name = impossible ? 'impossible' : 'possible';
  const samples = traces?.samples ?? [];
  const active = [...samples].reverse().find(([seconds]) => seconds <= time + .001);
  const { low, high } = limits(samples);
  const mapX = (seconds: number) => left + (right - left) * seconds / duration;
  const mapY = (value: number) => bottom - (bottom - top) * (value - low) / (high - low);

  function pathFor(channel: 1 | 2 | 3 | 4, limit: number) {
    return samples.filter(([seconds]) => seconds <= limit + .001).map((sample, index) =>
      (index === 0 ? 'M' : 'L') + mapX(sample[0]).toFixed(2) + ',' + mapY(sample[channel]).toFixed(2),
    ).join(' ');
  }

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
          {impossible ? 'Impossible events' : 'Possible events'} <span>{time.toFixed(2)} s</span>
        </div>
      </div>
      <div className="expectation-plot">
        <div className="expectation-heading">Impossible − possible prediction error</div>
        <svg viewBox="0 0 474 147" role="img"
          aria-label="Difference in mean feature prediction error for two matched pairs; zero means equal error.">
          {[low, 0, high].map((value) => <g key={value}>
            <line x1={left} x2={right} y1={mapY(value)} y2={mapY(value)} className={value === 0 ? 'expectation-zero' : 'expectation-grid'} />
            <text x={left - 10} y={mapY(value) + 4} textAnchor="end">{value > 0 ? '+' : ''}{value.toFixed(2)}</text>
          </g>)}
          {Array.from({ length: Math.floor(duration) + 1 }, (_, second) =>
            <text key={second} x={mapX(second)} y={138} textAnchor="middle">{second} s</text>)}
          {samples.length > 0 && <>
            <path d={pathFor(3, impossible ? time : 0)} className="expectation-pair wedge" />
            <path d={pathFor(4, impossible ? time : 0)} className="expectation-pair clear" />
            <line x1={mapX(time)} x2={mapX(time)} y1={top} y2={bottom} className="expectation-cursor" />
            {active && <circle cx={mapX(active[0])} cy={mapY((active[3] + active[4]) / 2)} r="3.8" fill="#f4e7bd" />}
          </>}
        </svg>
        <div className="expectation-legend">
          <span className="possible">Wedge pair</span><span className="impossible">No-wedge pair</span>
        </div>
        {active && <div className="expectation-delta">At {active[0].toFixed(2)} s: mean difference {(active[2] - active[1] >= 0 ? '+' : '') + (active[2] - active[1]).toFixed(4)}</div>}
        {unavailable && <p className="technical-credit" role="status">Prediction scores could not load.</p>}
      </div>
    </div>
    <div className="expectation-controls">
      <input type="range" min="0" max={finalStep} value={step}
        aria-label="Scrub possible and impossible clips" aria-valuetext={(impossible ? 'Impossible events, ' : 'Possible events, ') + time.toFixed(2) + ' seconds'}
        onChange={(event) => setManualFrame(Number(event.target.value))} />
      {manualFrame !== undefined && <button type="button" onClick={() => setManualFrame(undefined)}>Follow scroll</button>}
    </div>
    <figcaption className="technical-credit">Meta research footage · V-JEPA 2 ViT-L · zero means equal error; positive means greater error on the impossible clips</figcaption>
  </figure>;
}
