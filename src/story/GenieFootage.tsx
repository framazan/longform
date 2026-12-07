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

export function GenieFootage() {
  const stage = useRef<HTMLElement>(null);
  const panels = useRef<Array<HTMLCanvasElement | null>>([]);
  const p = useScrollProgress(stage, .43);
  const split = ease((p - .125) / .22);
  const cutFlight = ease((p - .47) / .09);
  const cutReturn = ease((p - .715) / .09);
  const branchTime = 9.8 * ease((p - .14) / .32);
  const flightTime = 11.7 * ease((p - .49) / .27);
  const returnTime = 22.7 * ease((p - .73) / .27);
  const active = p > 0;

  function drawBranches(video: HTMLVideoElement) {
    panels.current.forEach((panel, index) => {
      panel?.getContext('2d')?.drawImage(video,
        branchStarts[index], 0, branchWidth, branchHeight, 0, 0, branchWidth, branchHeight);
    });
  }

  return <figure ref={stage} className="footage-card" aria-label="Recorded Genie 2 river runs and Genie 3 flight and persistence demonstrations">
    <div className="genie-reels">
      <div className="genie-layer" style={{ opacity: 1 - cutFlight }} aria-hidden={cutFlight === 1}>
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
          <Reel name="branches" time={branchTime} active={active && p <= .58} onFrame={drawBranches} />
        </div>
      </div>
      <div className="genie-layer" style={{ opacity: cutFlight * (1 - cutReturn) }}>
        <div className="genie-single" style={{ transform: 'scale(' + (1 + .13 * ease((p - .51) / .21)) + ')' }}>
          <Reel name="flight" time={flightTime} active={p > .35 && p < .85} />
        </div>
      </div>
      <div className="genie-layer" style={{ opacity: cutReturn }}>
        <div className="genie-single" style={{ transform: 'scale(' + (1 + .15 * ease((p - .87) / .13)) + ')' }}>
          <Reel name="revisit" time={returnTime} active={p > .60} />
        </div>
      </div>
    </div>
  </figure>;
}
