import { Vec2, FingerState, TBlockState, TargetState, WorldState, Wall } from '../types';

export const ARENA_WIDTH = 640;
export const ARENA_HEIGHT = 440;

export function createInitialWorld(mode: 'open' | 'maze' = 'open'): WorldState {
  const walls: Wall[] = [
    // Outer boundary borders
    { x1: 10, y1: 10, x2: ARENA_WIDTH - 10, y2: 10 },
    { x1: ARENA_WIDTH - 10, y1: 10, x2: ARENA_WIDTH - 10, y2: ARENA_HEIGHT - 10 },
    { x1: ARENA_WIDTH - 10, y1: ARENA_HEIGHT - 10, x2: 10, y2: ARENA_HEIGHT - 10 },
    { x1: 10, y1: ARENA_HEIGHT - 10, x2: 10, y2: 10 },
  ];

  if (mode === 'maze') {
    // Two-room divider wall with a middle doorway
    walls.push({ x1: 320, y1: 10, x2: 320, y2: 160 });
    walls.push({ x1: 320, y1: 280, x2: 320, y2: ARENA_HEIGHT - 10 });
  }

  const finger: FingerState = {
    x: mode === 'maze' ? 120 : 180,
    y: 220,
    vx: 0,
    vy: 0,
    radius: 14,
  };

  const block: TBlockState = {
    x: mode === 'maze' ? 200 : 280,
    y: 220,
    angle: 0,
    vx: 0,
    vy: 0,
    vAngle: 0,
    barWidth: 72,
    barHeight: 22,
    stemWidth: 22,
    stemHeight: 52,
  };

  const target: TargetState = {
    x: mode === 'maze' ? 480 : 460,
    y: 220,
    angle: 0,
  };

  return {
    finger,
    block,
    target,
    walls,
    arenaWidth: ARENA_WIDTH,
    arenaHeight: ARENA_HEIGHT,
    stepCount: 0,
  };
}

export function cloneWorldState(state: WorldState): WorldState {
  return {
    finger: { ...state.finger },
    block: { ...state.block },
    target: { ...state.target },
    walls: [...state.walls],
    arenaWidth: state.arenaWidth,
    arenaHeight: state.arenaHeight,
    stepCount: state.stepCount,
  };
}

/**
 * Returns the 4 corner points of a rotated box
 */
function getBoxCorners(cx: number, cy: number, w: number, h: number, angle: number): Vec2[] {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const hw = w / 2;
  const hh = h / 2;

  const localCorners = [
    { x: -hw, y: -hh },
    { x: hw, y: -hh },
    { x: hw, y: hh },
    { x: -hw, y: hh },
  ];

  return localCorners.map((p) => ({
    x: cx + (p.x * cos - p.y * sin),
    y: cy + (p.x * sin + p.y * cos),
  }));
}

/**
 * The T-block is represented as two connected boxes:
 * 1. Horizontal crossbar (top)
 * 2. Vertical stem (bottom)
 */
export function getTBlockBoxes(block: TBlockState): Array<{ cx: number; cy: number; w: number; h: number; angle: number }> {
  const cos = Math.cos(block.angle);
  const sin = Math.sin(block.angle);

  // Local offset for bar: centered horizontally, placed at top
  // If stem is 52 and bar is 22, total height is 74.
  // COM is approximately near intersection.
  // Let bar local center be (0, -18)
  // Let stem local center be (0, 18)
  const barLocalOffset = { x: 0, y: -18 };
  const stemLocalOffset = { x: 0, y: 18 };

  const barCenter = {
    x: block.x + (barLocalOffset.x * cos - barLocalOffset.y * sin),
    y: block.y + (barLocalOffset.x * sin + barLocalOffset.y * cos),
  };

  const stemCenter = {
    x: block.x + (stemLocalOffset.x * cos - stemLocalOffset.y * sin),
    y: block.y + (stemLocalOffset.x * sin + stemLocalOffset.y * cos),
  };

  return [
    { cx: barCenter.x, cy: barCenter.y, w: block.barWidth, h: block.barHeight, angle: block.angle },
    { cx: stemCenter.x, cy: stemCenter.y, w: block.stemWidth, h: block.stemHeight, angle: block.angle },
  ];
}

/**
 * Step the physical world forward with continuous collision detection and impulse response
 */
export function stepPhysics(state: WorldState, action: Vec2, dt: number = 0.4): WorldState {
  const next = cloneWorldState(state);
  const f = next.finger;
  const b = next.block;

  // 1. Move finger with action (force/velocity impulse)
  const maxFingerSpeed = 16;
  const clampedAx = Math.max(-maxFingerSpeed, Math.min(maxFingerSpeed, action.x));
  const clampedAy = Math.max(-maxFingerSpeed, Math.min(maxFingerSpeed, action.y));

  f.vx = clampedAx;
  f.vy = clampedAy;
  f.x += f.vx * dt;
  f.y += f.vy * dt;

  // 2. Finger-Wall collisions
  for (const wall of next.walls) {
    resolveCircleSegmentCollision(f, wall.x1, wall.y1, wall.x2, wall.y2);
  }

  // Boundary clamp for finger
  f.x = Math.max(f.radius + 12, Math.min(next.arenaWidth - f.radius - 12, f.x));
  f.y = Math.max(f.radius + 12, Math.min(next.arenaHeight - f.radius - 12, f.y));

  // 3. Finger-Block collision (push interaction)
  const boxes = getTBlockBoxes(b);
  for (const box of boxes) {
    const col = checkCircleRotatedBoxCollision(f.x, f.y, f.radius, box.cx, box.cy, box.w, box.h, box.angle);
    if (col.collided) {
      // Displace block away from finger and apply torque based on contact lever arm
      const pushForce = 0.85;
      const nx = col.normalX;
      const ny = col.normalY;
      const depth = col.depth;

      // Move block away
      b.x += nx * depth * pushForce;
      b.y += ny * depth * pushForce;

      b.vx += nx * depth * 0.4;
      b.vy += ny * depth * 0.4;

      // Torque = r x F
      const rx = col.contactX - b.x;
      const ry = col.contactY - b.y;
      const torque = (rx * ny - ry * nx) * 0.0018;
      b.vAngle += torque * depth;

      // Finger pushback slightly
      f.x -= nx * depth * 0.15;
      f.y -= ny * depth * 0.15;
    }
  }

  // 4. Update block dynamics with damping / friction
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.angle += b.vAngle * dt;

  const linearFriction = 0.82;
  const angularFriction = 0.78;
  b.vx *= linearFriction;
  b.vy *= linearFriction;
  b.vAngle *= angularFriction;

  // 5. Block-Wall collisions
  for (const wall of next.walls) {
    resolveBlockWallCollision(b, wall);
  }

  // Keep block in bounds
  b.x = Math.max(35, Math.min(next.arenaWidth - 35, b.x));
  b.y = Math.max(35, Math.min(next.arenaHeight - 35, b.y));

  next.stepCount += 1;
  return next;
}

function resolveCircleSegmentCollision(f: FingerState, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return;

  const t = Math.max(0, Math.min(1, ((f.x - x1) * dx + (f.y - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;

  const distX = f.x - projX;
  const distY = f.y - projY;
  const dist = Math.hypot(distX, distY);

  if (dist < f.radius && dist > 0.0001) {
    const overlap = f.radius - dist;
    f.x += (distX / dist) * overlap;
    f.y += (distY / dist) * overlap;
  }
}

function resolveBlockWallCollision(b: TBlockState, wall: Wall) {
  const boxes = getTBlockBoxes(b);
  for (const box of boxes) {
    const corners = getBoxCorners(box.cx, box.cy, box.w, box.h, box.angle);
    for (const p of corners) {
      const dx = wall.x2 - wall.x1;
      const dy = wall.y2 - wall.y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) continue;

      const t = Math.max(0, Math.min(1, ((p.x - wall.x1) * dx + (p.y - wall.y1) * dy) / lenSq));
      const projX = wall.x1 + t * dx;
      const projY = wall.y1 + t * dy;

      const distX = p.x - projX;
      const distY = p.y - projY;
      const dist = Math.hypot(distX, distY);
      const minDistance = 6;

      if (dist < minDistance && dist > 0.0001) {
        const pushX = (distX / dist) * (minDistance - dist);
        const pushY = (distY / dist) * (minDistance - dist);
        b.x += pushX;
        b.y += pushY;
        b.vx *= -0.2;
        b.vy *= -0.2;
      }
    }
  }
}

function checkCircleRotatedBoxCollision(
  cx: number, cy: number, r: number,
  boxX: number, boxY: number, boxW: number, boxH: number, angle: number
) {
  // Transform circle center into box's local coordinate frame
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const dx = cx - boxX;
  const dy = cy - boxY;

  const localCx = dx * cos - dy * sin;
  const localCy = dx * sin + dy * cos;

  // Closest point on box
  const halfW = boxW / 2;
  const halfH = boxH / 2;
  const clampedX = Math.max(-halfW, Math.min(halfW, localCx));
  const clampedY = Math.max(-halfH, Math.min(halfH, localCy));

  const localDistX = localCx - clampedX;
  const localDistY = localCy - clampedY;
  const distSq = localDistX * localDistX + localDistY * localDistY;

  if (distSq < r * r) {
    const dist = Math.sqrt(distSq);
    // World space normal
    let localNx = 0;
    let localNy = 0;

    if (dist > 0.0001) {
      localNx = localDistX / dist;
      localNy = localDistY / dist;
    } else {
      // Circle is inside box center, push along shortest axis
      const overlapX = halfW - Math.abs(localCx);
      const overlapY = halfH - Math.abs(localCy);
      if (overlapX < overlapY) {
        localNx = localCx >= 0 ? 1 : -1;
      } else {
        localNy = localCy >= 0 ? 1 : -1;
      }
    }

    const worldCos = Math.cos(angle);
    const worldSin = Math.sin(angle);
    const worldNx = -(localNx * worldCos - localNy * worldSin);
    const worldNy = -(localNx * worldSin + localNy * worldCos);

    return {
      collided: true,
      depth: r - dist,
      normalX: worldNx,
      normalY: worldNy,
      contactX: boxX + (clampedX * worldCos - clampedY * worldSin),
      contactY: boxY + (clampedX * worldSin + clampedY * worldCos),
    };
  }

  return { collided: false, depth: 0, normalX: 0, normalY: 0, contactX: 0, contactY: 0 };
}
