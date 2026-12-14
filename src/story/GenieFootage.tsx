import { useEffect, useRef } from 'react';
import { ease, useScrollProgress } from './scrollProgress';

const media = import.meta.env.BASE_URL + 'media/';
const branchSourceWidth = 1800;
const branchWidth = 584;
const branchHeight = 332;
const branchStarts = [2, 608, 1214];

function Reel({ name, time, active, onFrame }: {
  name: string; time: number; active: boolean; onFrame?: (video: HTMLVideoElement) => void;
}) {
  const element = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = element.current;
    if (!video || !active) return;
    if (!video.getAttribute('src')) video.src = media + 'genie-' + name + '.mp4';
    function update() {
      if (!video || video.seeking || !Number.isFinite(video.duration)) return;
      const target = Math.min(video.duration - .07, Math.max(0, time));
      if (Math.abs(target - video.currentTime) >= .058) video.currentTime = target;
    }
    video.addEventListener('loadedmetadata', update);
    video.addEventListener('seeked', update);
    update();
    return () => {
      video.removeEventListener('loadedmetadata', update);
      video.removeEventListener('seeked', update);
    };
  }, [name, active, time]);

  return <video ref={element} playsInline muted preload="metadata" aria-hidden="true"
    className={onFrame ? 'genie-branch-source' : undefined}
    onLoadedData={(event) => onFrame?.(event.currentTarget)}
    onSeeked={(event) => onFrame?.(event.currentTarget)}
    poster={media + 'genie-' + name + '.webp'} />;
}

export function GenieBoatFootage() {
  const stage = useRef<HTMLElement>(null);
  const panels = useRef<Array<HTMLCanvasElement | null>>([]);
  const p = useScrollProgress(stage, .43);
  const split = ease((p - .125) / .33);
  const branchTime = 9.8 * ease((p - .14) / .48);

  function drawBranches(video: HTMLVideoElement) {
    panels.current.forEach((panel, index) => {
      panel?.getContext('2d')?.drawImage(video,
        branchStarts[index], 0, branchWidth, branchHeight, 0, 0, branchWidth, branchHeight);
    });
  }

  return <figure ref={stage} className="footage-card" aria-label="Genie river runs showing different paths from the same starting image">
    <div className="genie-reels">
      <div className="genie-layer">
        <div className="genie-branch-comparison">
          <div className="genie-branch-panels">
            {branchStarts.map((start, index) => {
              const side = index - 1;
              const swing = Math.sin(Math.PI * split);
              return <div key={start} className="genie-branch-panel" style={{
                opacity: side === 0 ? 1 : split,
                zIndex: side === 0 ? 1 : undefined,
                transform: side === 0 ? `scale(${1 + .25 * (1 - split)})` :
                  `translateY(${-side * 90 * (1 - split)}%) rotate(${side * swing * 4}deg)`,
                backgroundImage: `url(${media}genie-branches.webp)`,
                backgroundSize: `${branchSourceWidth / branchWidth * 100}% 100%`,
                backgroundPositionX: `${start / (branchSourceWidth - branchWidth) * 100}%`,
              }}>
                <canvas ref={(panel) => { panels.current[index] = panel; }}
                  width={branchWidth} height={branchHeight} aria-hidden="true" />
              </div>;
            })}
          </div>
          <Reel name="branches" time={branchTime} active={p > 0} onFrame={drawBranches} />
        </div>
      </div>
    </div>
  </figure>;
}

export function GenieLaterFootage({ slideMode = false }: { slideMode?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const flightStep = useRef<HTMLDivElement>(null);
  const painterStep = useRef<HTMLDivElement>(null);
  const slideProgress = useScrollProgress(stage, .5);
  const normalFlightProgress = useScrollProgress(flightStep, .5, true);
  const normalPainterProgress = useScrollProgress(painterStep, .5, true);
  const flightProgress = slideMode ? Math.min(1, slideProgress * 2) : normalFlightProgress;
  const painterProgress = slideMode ? Math.max(0, Math.min(1, (slideProgress - .5) * 2)) : normalPainterProgress;

  return <div ref={stage} className="genie-later-reels" aria-label="Genie glider and painter videos">
    <div ref={flightStep} className="genie-reel-step genie-glider">
      <div className="genie-single"><Reel name="flight" time={11.7 * flightProgress} active={flightProgress > 0 && flightProgress < 1} /></div>
    </div>
    <div ref={painterStep} className="genie-reel-step genie-painter">
      <div className="genie-single"><Reel name="revisit" time={22.7 * painterProgress} active={painterProgress > 0 && painterProgress < 1} /></div>
    </div>
  </div>;
}
