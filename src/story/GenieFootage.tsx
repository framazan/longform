import { useEffect, useRef } from 'react';
import { ease, useScrollProgress } from './scrollProgress';

const media = import.meta.env.BASE_URL + 'media/';

function Reel({ name, time, active }: { name: string; time: number; active: boolean }) {
  const element = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = element.current;
    if (!video || !active) return;
    if (!video.getAttribute('src')) video.src = media + 'genie-' + name + '.mp4';
    function update() {
      if (!video || !Number.isFinite(video.duration)) return;
      const target = Math.min(video.duration - .07, Math.max(0, time));
      if (Math.abs(target - video.currentTime) >= .058) video.currentTime = target;
    }
    video.addEventListener('loadedmetadata', update);
    update();
    return () => video.removeEventListener('loadedmetadata', update);
  }, [name, active, time]);

  return <video ref={element} playsInline muted preload="metadata" aria-hidden="true"
    poster={media + 'genie-' + name + '.webp'} />;
}

export function GenieFootage() {
  const stage = useRef<HTMLElement>(null);
  const p = useScrollProgress(stage, .43);
  const split = ease((p - .125) / .22);
  const cutFlight = ease((p - .47) / .09);
  const cutReturn = ease((p - .715) / .09);
  const branchTime = 9.8 * ease((p - .08) / .37);
  const flightTime = 11.7 * ease((p - .49) / .27);
  const returnTime = 22.7 * ease((p - .73) / .27);
  const active = p > 0;
  return <figure ref={stage} className="footage-card" aria-label="Recorded Genie 2 river runs and Genie 3 flight and persistence demonstrations">
    <div className="genie-reels">
      <div className="genie-layer" style={{ opacity: 1 - cutFlight }}>
        <div className="genie-branch-window" style={{
          width: (56 + 44 * split) + '%',
          aspectRatio: String(1.86 + 3.56 * split),
          transform: 'scale(' + (1 + .09 * (1 - split) * ease(p * 15)) + ')',
        }}>
          <div className="genie-branch-track" style={{ width: (299 - 199 * split) + '%' }}>
            <Reel name="branches" time={branchTime} active={active && p <= .58} />
          </div>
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
    <figcaption className="technical-credit">Recorded outputs · Google DeepMind Genie 2 and Genie 3</figcaption>
  </figure>;
}
