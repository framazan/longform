import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { cloneWorldState } from '../sim/physics';
import type { TargetState, WorldState } from '../types';
import { angleDelta, place, poseOf, reached, startingWorld, type Point, type Pose, type PushPlan } from './pushPlanner';

type Editable = 'block' | 'target';
type Motion = { started: number; duration: number; frames: Pose[] };
type Board = { paths: Point[][]; motion?: Motion; reached: boolean };

const base = new URL(import.meta.env.BASE_URL + 'models/', document.baseURI).href;
const rotationStep = Math.PI / 12;
const degrees = (angle: number) => (Math.round(angle * 180 / Math.PI) + 360) % 360;

function block(c: CanvasRenderingContext2D, pose: TargetState) {
  c.save();
  c.translate(pose.x, pose.y);
  c.rotate(pose.angle);
  c.beginPath();
  c.moveTo(-36, -29);
  c.lineTo(36, -29);
  c.lineTo(36, -7);
  c.lineTo(11, -7);
  c.lineTo(11, 44);
  c.lineTo(-11, 44);
  c.lineTo(-11, -7);
  c.lineTo(-36, -7);
  c.closePath();
  c.restore();
}

function displayedPose(world: WorldState, motion: Motion | undefined, now: number): Pose {
  if (!motion) return poseOf(world);
  const progress = Math.max(0, Math.min(1, (now - motion.started) / motion.duration));
  const index = progress * (motion.frames.length - 1);
  const first = motion.frames[Math.floor(index)];
  const second = motion.frames[Math.min(Math.floor(index) + 1, motion.frames.length - 1)];
  return first.map((value, i) => value + (i === 4 ? angleDelta(second[i] - value) : second[i] - value) * (index % 1)) as Pose;
}

function mapBoard(world: WorldState, width: number, height: number) {
  const scale = Math.min(width / (world.arenaWidth + 32), height / (world.arenaHeight + 32));
  return { scale, x: (width - world.arenaWidth * scale) / 2, y: (height - world.arenaHeight * scale) / 2 };
}

function trialWorld(initial: WorldState) {
  const copy = cloneWorldState(initial);
  const { block, finger, arenaWidth } = copy;
  if (Math.hypot(finger.x - block.x, finger.y - block.y) < 58) {
    finger.x = block.x + (block.x > arenaWidth / 2 ? -78 : 78);
    finger.y = block.y;
  }
  return copy;
}

function render(c: CanvasRenderingContext2D, width: number, height: number, world: WorldState, board: Board, selected: Editable, now: number) {
  const [fx, fy, bx, by, angle] = displayedPose(world, board.motion, now);
  const shade = c.createLinearGradient(0, 0, width, height);
  shade.addColorStop(0, '#182832');
  shade.addColorStop(1, '#101920');
  c.fillStyle = shade;
  c.fillRect(0, 0, width, height);
  const map = mapBoard(world, width, height);
  c.save();
  c.translate(map.x, map.y);
  c.scale(map.scale, map.scale);
  c.strokeStyle = '#879eaf53';
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(0, 0, world.arenaWidth, world.arenaHeight, 12);
  c.stroke();
  c.fillStyle = '#a5c8dd17';
  for (let x = 24; x < world.arenaWidth; x += 24) for (let y = 24; y < world.arenaHeight; y += 24) c.fillRect(x, y, 1.7, 1.7);
  c.setLineDash([6, 7]);
  board.paths.forEach((path, index) => {
    c.beginPath();
    c.moveTo(...path[0]);
    for (const point of path.slice(1)) c.lineTo(...point);
    c.strokeStyle = index === board.paths.length - 1 ? '#eac386' : '#9cc8df49';
    c.lineWidth = index === board.paths.length - 1 ? 3 : 1.7;
    c.stroke();
  });
  block(c, world.target);
  c.fillStyle = '#e3b36a1a';
  c.fill();
  c.strokeStyle = board.reached ? '#b1e5b5' : '#e3b36a';
  c.lineWidth = selected === 'target' ? 4.4 : 3;
  c.stroke();
  c.setLineDash([]);
  block(c, { x: bx, y: by, angle });
  const fill = c.createLinearGradient(bx - 36, by - 29, bx + 36, by + 44);
  fill.addColorStop(0, '#b7dfef');
  fill.addColorStop(1, '#578da7');
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = selected === 'block' ? '#dfedfa' : '#a3c4d3';
  c.lineWidth = selected === 'block' ? 3.8 : 1.7;
  c.stroke();
  c.fillStyle = '#f6e6c3';
  c.beginPath();
  c.arc(fx, fy, world.finger.radius, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export default function PushDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const worker = useRef<Worker | null>(null);
  const origin = useRef(startingWorld());
  const world = useRef(cloneWorldState(origin.current));
  const board = useRef<Board>({ paths: [], reached: false });
  const edit = useRef<Editable>('target');
  const drag = useRef<{ id: number; item: Editable; dx: number; dy: number }>();
  const paint = useRef(() => {});
  const epoch = useRef(0);
  const running = useRef(false);
  const queued = useRef(false);
  const busy = useRef(false);
  const timer = useRef(0);
  const cutoff = useRef(0);
  const allowCheckpoint = useRef(true);
  const activeElapsed = useRef<number>();
  const [selected, setSelected] = useState<Editable>('target');
  const [angle, setAngle] = useState(0);
  const [status, setStatus] = useState('');
  const [phase, setPhase] = useState<'ready' | 'loading' | 'moving' | 'paused'>('ready');

  function stop() {
    epoch.current++;
    running.current = false;
    queued.current = false;
    clearTimeout(timer.current);
  }

  useEffect(() => {
    const surface = canvas.current;
    const c = surface?.getContext('2d', { alpha: false });
    if (!surface || !c) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0, height = 0, frame = 0;
    let visible = true;
    function draw(now: number) {
      frame = 0;
      if (!surface || !c || !width || !height || !visible) return;
      const motion = board.current.motion;
      if (motion && activeElapsed.current === undefined && (reduce.matches || now >= motion.started + motion.duration)) {
        board.current.motion = undefined;
      }
      c.setTransform(surface.width / width, 0, 0, surface.height / height, 0, 0);
      render(c, width, height, world.current, board.current, edit.current,
        activeElapsed.current === undefined || !motion ? now : motion.started + activeElapsed.current);
      if (board.current.motion && activeElapsed.current === undefined) schedule();
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
    paint.current = schedule;
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      const ratio = Math.min(devicePixelRatio || 1, 1.75);
      surface.width = Math.max(1, Math.round(width * ratio));
      surface.height = Math.max(1, Math.round(height * ratio));
      schedule();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else if (running.current) {
        stop();
        setPhase('ready');
      }
    });
    resize.observe(surface);
    observer.observe(surface);
    reduce.addEventListener('change', schedule);
    return () => {
      resize.disconnect();
      observer.disconnect();
      reduce.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
      clearTimeout(timer.current);
      clearTimeout(cutoff.current);
      worker.current?.terminate();
      worker.current = null;
      busy.current = false;
    };
  }, []);

  function accept(result: PushPlan) {
    world.current = result.world;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 1 : 230;
    board.current = { paths: result.paths, reached: reached(world.current), motion: {
      started: performance.now(), duration, frames: result.frames,
    } };
    paint.current();
    setPhase('moving');
    setStatus(result.learned ? 'Checkpoint active' : 'Running with physics only');
    if (board.current.reached || world.current.stepCount > 430) {
      const done = board.current.reached;
      timer.current = window.setTimeout(() => {
        stop();
        setPhase('ready');
        setStatus(done ? 'Target aligned.' : 'The pusher stopped short. Adjust either pose to try again.');
      }, duration);
    } else {
      // Start computing the next move while this one is on screen.
      timer.current = window.setTimeout(requestPlan, Math.max(0, duration - 110));
    }
  }

  function requestPlan() {
    if (!running.current) return;
    if (busy.current) {
      queued.current = true;
      return;
    }
    busy.current = true;
    const id = epoch.current;
    const onFailure = () => {
      clearTimeout(cutoff.current);
      worker.current?.terminate();
      worker.current = null;
      busy.current = false;
      if (allowCheckpoint.current) {
        allowCheckpoint.current = false;
        requestPlan();
      } else if (running.current) {
        stop();
        setPhase('ready');
        setStatus('The planner stopped. Press Run to retry.');
      }
    };
    try {
      const planner = worker.current ??= new Worker(new URL('./checkpoint.worker.ts', import.meta.url), { type: 'module' });
      planner.onmessage = ({ data }: MessageEvent<{ id: number; result: PushPlan }>) => {
        busy.current = false;
        clearTimeout(cutoff.current);
        if (data.id === epoch.current && running.current) {
          queued.current = false;
          const motion = board.current.motion;
          if (motion && activeElapsed.current === undefined && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const wait = Math.max(0, motion.started + motion.duration - performance.now());
            timer.current = window.setTimeout(() => {
              if (data.id === epoch.current && running.current) accept(data.result);
            }, wait);
          } else accept(data.result);
        } else if (queued.current) {
          queued.current = false;
          requestPlan();
        }
      };
      planner.onerror = onFailure;
      cutoff.current = window.setTimeout(onFailure, 20000);
      planner.postMessage({ id, base, world: world.current, useCheckpoint: allowCheckpoint.current });
    } catch {
      onFailure();
    }
  }

  function select(pose: Editable) {
    edit.current = pose;
    setSelected(pose);
    setAngle(degrees(origin.current[pose].angle));
    paint.current();
  }

  function apply(pose: Editable, next: TargetState) {
    stop();
    const safe = place(origin.current, next);
    Object.assign(origin.current[pose], safe);
    if (pose === edit.current) setAngle(degrees(safe.angle));
    world.current = trialWorld(origin.current);
    activeElapsed.current = undefined;
    board.current = { paths: [], reached: false };
    setPhase('ready');
    setStatus('');
    paint.current();
  }

  function offset(pose: Editable, x: number, y: number, angle: number) {
    const current = origin.current[pose];
    apply(pose, { x: current.x + x, y: current.y + y, angle: current.angle + angle });
  }

  function position(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const map = mapBoard(world.current, bounds.width, bounds.height);
    return {
      x: (event.clientX - bounds.left - map.x) / map.scale,
      y: (event.clientY - bounds.top - map.y) / map.scale,
    };
  }

  function hit(point: TargetState, x: number, y: number) {
    const cosine = Math.cos(point.angle);
    const sine = Math.sin(point.angle);
    const dx = x - point.x;
    const dy = y - point.y;
    const localX = dx * cosine + dy * sine;
    const localY = -dx * sine + dy * cosine;
    return (Math.abs(localX) <= 45 && localY >= -38 && localY <= 3) ||
      (Math.abs(localX) <= 21 && localY >= -17 && localY <= 56);
  }

  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || drag.current) return;
    const { x, y } = position(event);
    const motion = board.current.motion;
    const now = motion && activeElapsed.current !== undefined ? motion.started + activeElapsed.current : performance.now();
    const [, , blockX, blockY, blockAngle] = displayedPose(world.current, motion, now);
    const visibleBlock = { x: blockX, y: blockY, angle: blockAngle };
    const blockHit = hit(visibleBlock, x, y);
    const targetHit = hit(world.current.target, x, y);
    const item = blockHit === targetHit ? edit.current : blockHit ? 'block' : 'target';
    select(item);
    const pose = item === 'block' ? visibleBlock : world.current.target;
    const isHit = blockHit || targetHit;
    drag.current = { id: event.pointerId, item, dx: isHit ? x - pose.x : 0, dy: isHit ? y - pose.y : 0 };
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    apply(item, { x: x - drag.current.dx, y: y - drag.current.dy, angle: pose.angle });
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const input = drag.current;
    if (input?.id !== event.pointerId) return;
    const { x, y } = position(event);
    apply(input.item, { x: x - input.dx, y: y - input.dy, angle: origin.current[input.item].angle });
  }

  function release(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id === event.pointerId) drag.current = undefined;
  }

  function keys(event: KeyboardEvent<HTMLCanvasElement>) {
    const command: Record<string, [number, number, number]> = {
      ArrowLeft: [-12, 0, 0], ArrowRight: [12, 0, 0], ArrowUp: [0, -12, 0], ArrowDown: [0, 12, 0],
      '[': [0, 0, -rotationStep], ']': [0, 0, rotationStep],
    };
    if (!command[event.key]) return;
    event.preventDefault();
    offset(edit.current, ...command[event.key]);
  }

  function run() {
    if (running.current) {
      stop();
      if (phase === 'loading') {
        setPhase('ready');
        setStatus('');
        return;
      }
      const motion = board.current.motion;
      if (motion) activeElapsed.current = Math.min(motion.duration, Math.max(0, performance.now() - motion.started));
      setPhase('paused');
      paint.current();
      return;
    }
    if (phase === 'paused' && board.current.motion && activeElapsed.current !== undefined) {
      board.current.motion.started = performance.now() - activeElapsed.current;
      activeElapsed.current = undefined;
      paint.current();
    }
    if (phase !== 'paused') {
      world.current = trialWorld(origin.current);
      board.current = { paths: [], reached: false };
      activeElapsed.current = undefined;
      paint.current();
      if (reached(world.current)) {
        setStatus('The starting block already lines up with the goal.');
        return;
      }
    }
    running.current = true;
    setPhase(phase === 'paused' ? 'moving' : 'loading');
    setStatus(phase === 'paused' ? 'Planning the next move…' : 'Loading the checkpoint…');
    requestPlan();
  }

  function reset() {
    stop();
    origin.current = startingWorld();
    world.current = cloneWorldState(origin.current);
    activeElapsed.current = undefined;
    board.current = { paths: [], reached: false };
    select('target');
    setPhase('ready');
    setStatus('');
    paint.current();
  }

  return (
    <figure className="demo-figure">
      <canvas ref={canvas} className="push-board" tabIndex={0}
        aria-label="T-block board. Drag either T to move it. Arrow keys move the selected T. Bracket keys rotate it."
        onKeyDown={keys} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
        onLostPointerCapture={release} />
      <div className="demo-controls">
        <div className="button-group" role="group" aria-label="Select a piece">
          <button type="button" aria-pressed={selected === 'block'} onClick={() => select('block')}>Starting T</button>
          <button type="button" aria-pressed={selected === 'target'} onClick={() => select('target')}>Target T</button>
        </div>
        <div className="button-group" role="group" aria-label="Rotate the selected piece">
          <button type="button" onClick={() => offset(selected, 0, 0, -rotationStep)} aria-label="Rotate left">↶</button>
          <label className="angle-control">
            <span>Angle</span>
            <input type="range" min="0" max="359" value={angle} aria-valuetext={angle + ' degrees'}
              onChange={(event) => apply(selected, { ...origin.current[selected], angle: Number(event.target.value) * Math.PI / 180 })} />
            <output>{angle}°</output>
          </label>
          <button type="button" onClick={() => offset(selected, 0, 0, rotationStep)} aria-label="Rotate right">↷</button>
        </div>
        <div className="button-group">
          <button type="button" className="action-button" onClick={run}>
            {phase === 'loading' ? 'Cancel' : phase === 'moving' ? 'Pause' : phase === 'paused' ? 'Resume' : 'Run'}
          </button>
          <button type="button" onClick={reset}>Reset</button>
        </div>
      </div>
      <figcaption className="demo-status" aria-live="polite">{status}</figcaption>
    </figure>
  );
}
