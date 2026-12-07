import { createInitialWorld, stepPhysics } from '../sim/physics';
import type { TargetState, Vec2, WorldState } from '../types';

export type Point = [number, number];
export type Pose = [number, number, number, number, number];
export type PushPlan = { frames: Pose[]; paths: Point[][]; world: WorldState; learned: boolean };

const WIDTH = 920;
const HEIGHT = 560;
const STEP = .45;
export const MACRO_STEPS = 5;
export const poseOf = ({ finger, block }: WorldState): Pose => [finger.x, finger.y, block.x, block.y, block.angle];
export const angleDelta = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

export function startingWorld(): WorldState {
  const world = createInitialWorld();
  return {
    ...world,
    arenaWidth: WIDTH,
    arenaHeight: HEIGHT,
    finger: { ...world.finger, x: 160, y: 441 },
    block: { ...world.block, x: 252, y: 400 },
    target: { x: 719, y: 160, angle: 0 },
    walls: [
      { x1: 10, y1: 10, x2: WIDTH - 10, y2: 10 },
      { x1: WIDTH - 10, y1: 10, x2: WIDTH - 10, y2: HEIGHT - 10 },
      { x1: WIDTH - 10, y1: HEIGHT - 10, x2: 10, y2: HEIGHT - 10 },
      { x1: 10, y1: HEIGHT - 10, x2: 10, y2: 10 },
    ],
  };
}

export function place(world: WorldState, pose: TargetState): TargetState {
  return {
    x: clamp(pose.x, 60, world.arenaWidth - 60),
    y: clamp(pose.y, 60, world.arenaHeight - 60),
    angle: angleDelta(pose.angle),
  };
}

export function reached({ block, target }: WorldState) {
  return Math.hypot(block.x - target.x, block.y - target.y) <= 18 &&
    Math.abs(angleDelta(block.angle - target.angle)) <= .25;
}

function drive(world: WorldState, offset: number, steering: number, turn: number): Vec2 {
  const { block: b, target: g, finger: f } = world;
  const dx = g.x - b.x;
  const dy = g.y - b.y;
  const distance = Math.hypot(dx, dy);
  const error = angleDelta(g.angle - b.angle);
  const bearing = distance > 10 ? Math.atan2(dy, dx) : b.angle + (error > 0 ? .6 : -.6);
  const direction = bearing + steering;
  const x = Math.cos(direction);
  const y = Math.sin(direction);
  const fx = f.x - b.x;
  const fy = f.y - b.y;
  const projection = fx * x + fy * y;
  const side = -fx * y + fy * x;
  const contact = clamp(offset - error * (distance < 80 ? 17 : 10), -30, 30);
  let wx = b.x - 62 * x - y * contact;
  let wy = b.y - 62 * y + x * contact;
  const separation = Math.hypot(fx, fy);
  if (projection < -18 && Math.abs(side - contact) < 17) {
    const pushLength = Math.min(24, 5 + distance * .20);
    wx = f.x + x * pushLength - y * (contact - side) * .29;
    wy = f.y + y * pushLength + x * (contact - side) * .29;
  } else if (projection > -32 && separation < 106) {
    const local = Math.atan2(fy, fx) + turn * .55;
    wx = b.x + Math.cos(local) * 72;
    wy = b.y + Math.sin(local) * 72;
  }
  const vx = clamp(wx, 25, world.arenaWidth - 25) - f.x;
  const vy = clamp(wy, 25, world.arenaHeight - 25) - f.y;
  const command = Math.min(16 / (Math.hypot(vx, vy) || 1), 1.75);
  return { x: vx * command, y: vy * command };
}

function cost(world: WorldState, initial: WorldState) {
  const { block: b, target: g, finger: f } = world;
  const distance = Math.hypot(b.x - g.x, b.y - g.y);
  const angle = Math.abs(angleDelta(b.angle - g.angle));
  const bearing = Math.atan2(g.y - b.y, g.x - b.x);
  const alignment = Math.hypot(f.x - (b.x - 48 * Math.cos(bearing)), f.y - (b.y - 48 * Math.sin(bearing)));
  const motion = Math.hypot(b.x - initial.block.x, b.y - initial.block.y);
  return distance + angle * (distance < 75 ? 37 : 9) + alignment * .35 + Math.max(0, 12 - motion) * .04;
}

function trial(initial: WorldState, offset: number, steering: number, turn: number) {
  const actions: Vec2[] = [];
  const states: WorldState[] = [];
  let world = initial;
  for (let step = 0; step < 20; step++) {
    const action = drive(world, offset, steering, turn);
    world = stepPhysics(world, action, STEP);
    actions.push(action);
    states.push(world);
    if (reached(world)) break;
  }
  return { actions, states, cost: cost(world, initial) - (reached(world) ? 45 : 0) };
}

export function candidates(world: WorldState) {
  const trials = [];
  for (const steering of [-.58, -.27, 0, .27, .58]) {
    for (const offset of [-23, -11, 0, 11, 23]) {
      for (const turn of [-1, 1]) trials.push(trial(world, offset, steering, turn));
    }
  }
  const sorted = trials.sort((a, b) => a.cost - b.cost);
  const fingerprints = new Set<string>();
  const picks: typeof trials = [];
  for (const entry of sorted) {
    if (entry.cost > sorted[0].cost + 20) break;
    const commands = entry.actions.slice(0, MACRO_STEPS).map(({x, y}) => [Math.round(x / 2), Math.round(y / 2)]);
    const key = commands.join('/');
    if (fingerprints.has(key)) continue;
    picks.push(entry);
    fingerprints.add(key);
    if (picks.length === 6) break;
  }
  return picks;
}
