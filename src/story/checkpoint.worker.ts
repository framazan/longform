import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm';
import runtime from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import loader from 'onnxruntime-web/ort-wasm-simd-threaded.mjs?url';
import { angleDelta, candidates, MACRO_STEPS, poseOf, type PushPlan } from './pushPlanner';
import type { Vec2, WorldState } from '../types';

env.wasm.numThreads = 1;
env.wasm.wasmPaths = { wasm: runtime, mjs: loader };

const size = 224;
const pixels = size * size;
const mean = [.485, .456, .406];
const deviation = [.229, .224, .225];
const displayScale = size / 512;
const localScale = 1.65;
let sessions: Promise<InferenceSession[]> | undefined;
let modelUnavailable = false;
let context: OffscreenCanvasRenderingContext2D | null = null;

type Request = { id: number; base: string; world: WorldState; useCheckpoint: boolean };

function frame(input: Float32Array, frameIndex: number, source: WorldState, goal: boolean) {
  context ??= new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas preprocessing is unavailable.');
  const c = context;
  const { block, finger, target } = source;
  const dx = target.x - block.x;
  const dy = target.y - block.y;
  const distance = Math.hypot(dx, dy);
  const progress = goal ? Math.min(1, 55 / Math.max(1, distance)) : 0;
  const moveX = dx * progress * localScale;
  const moveY = dy * progress * localScale;
  const angle = block.angle + (goal ? Math.max(-.4, Math.min(.4, angleDelta(target.angle - block.angle))) : 0);
  c.setTransform(displayScale, 0, 0, displayScale, 0, 0);
  c.fillStyle = '#fff';
  c.fillRect(0, 0, 512, 512);
  c.strokeStyle = '#d3d3d3';
  c.lineWidth = 3;
  c.strokeRect(5, 5, 501, 501);
  c.save();
  c.translate(256 + moveX, 256 + moveY);
  c.rotate(angle);
  c.fillStyle = '#778899';
  c.fillRect(-60, -48, 120, 30);
  c.fillRect(-15, -18, 30, 90);
  c.restore();
  c.fillStyle = '#4169e1';
  c.beginPath();
  const x = (finger.x - block.x) * localScale;
  const y = (finger.y - block.y) * localScale;
  const length = Math.hypot(x, y) || 1;
  const limit = Math.min(1, 174 / length);
  c.arc(256 + x * limit + moveX * .68, 256 + y * limit + moveY * .68, 15, 0, Math.PI * 2);
  c.fill();
  const image = c.getImageData(0, 0, size, size).data;
  for (let channel = 0; channel < 3; channel++) {
    const offset = (frameIndex * 3 + channel) * pixels;
    for (let pixel = 0; pixel < pixels; pixel++) {
      input[offset + pixel] = (image[pixel * 4 + channel] / 255 - mean[channel]) / deviation[channel];
    }
  }
}

async function score(world: WorldState, base: string, plans: Vec2[][]) {
  if (!sessions) {
    const options = { executionProviders: ['wasm'] } satisfies InferenceSession.SessionOptions;
    sessions = Promise.all([
      InferenceSession.create(base + 'encoder.onnx', options),
      InferenceSession.create(base + 'predictor.onnx', options),
    ]);
  }
  const [encoder, predictor] = await sessions;
  const input = new Float32Array(6 * pixels);
  frame(input, 0, world, false);
  frame(input, 1, world, true);
  const { embedding } = await encoder.run({ pixels: new Tensor('float32', input, [2, 3, size, size]) });
  const [start, goal] = [(embedding.data as Float32Array).subarray(0, 192), (embedding.data as Float32Array).subarray(192, 384)];
  const history = new Float32Array(plans.length * 3 * 192);
  const commands = new Float32Array(plans.length * 3 * 10);
  plans.forEach((actions, i) => {
    for (let slot = 0; slot < 3; slot++) history.set(start, (i * 3 + slot) * 192);
    actions.slice(0, MACRO_STEPS).forEach(({ x, y }, step) => {
      const index = (i * 3 + 2) * 10 + step * 2;
      commands[index] = x / 15;
      commands[index + 1] = y / 15;
    });
  });
  const { prediction } = await predictor.run({
    history: new Tensor('float32', history, [plans.length, 3, 192]),
    actions: new Tensor('float32', commands, [plans.length, 3, 10]),
  });
  return plans.map((_, index) => {
    let cost = 0;
    for (let channel = 0; channel < 192; channel++) {
      const error = Number(prediction.data[index * 192 + channel]) - goal[channel];
      cost += error * error;
    }
    return cost;
  });
}

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  const { id, world, base, useCheckpoint } = data;
  const options = candidates(world);
  let winner = options[0];
  let learned = false;
  if (useCheckpoint && !modelUnavailable) {
    try {
      const scores = await score(world, base, options.map(({ actions }) => actions));
      if (!scores.every(Number.isFinite)) throw new Error('Invalid model scores.');
      const low = Math.min(...scores);
      const span = Math.max(1e-5, Math.max(...scores) - low);
      const cost = (index: number) => options[index].cost + 7 * (scores[index] - low) / span;
      let best = 0;
      for (let index = 1; index < options.length; index++) if (cost(index) < cost(best)) best = index;
      winner = options[best];
      learned = true;
    } catch {
      modelUnavailable = true;
    }
  }
  const states = winner.states.slice(0, MACRO_STEPS);
  const result: PushPlan = {
    world: states[states.length - 1],
    frames: [poseOf(world), ...states.map(poseOf)],
    paths: [...options.filter((option) => option !== winner), winner].map(({ states }) => [
      [world.finger.x, world.finger.y],
      ...states.map(({ finger }): [number, number] => [finger.x, finger.y]),
    ]),
    learned,
  };
  self.postMessage({ id, result });
};
