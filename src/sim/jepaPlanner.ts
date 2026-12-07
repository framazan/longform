import { Vec2, WorldState, Trajectory, CEMPlanResult, LatentAnalysis } from '../types';
import { cloneWorldState, stepPhysics } from './physics';

export const LATENT_DIM = 32;

// Pseudo-random projection matrix fixed weights for latent embedding computation
const PROJECTION_WEIGHTS: number[][] = Array.from({ length: LATENT_DIM }, (_, i) => {
  return Array.from({ length: 8 }, (_, j) => {
    return Math.sin((i + 1) * 31.7 + (j + 1) * 17.3);
  });
});

/**
 * JEPA Latent Encoder E_phi(x)
 * Takes state geometry (or simulated image features) and projects down to 32-D latent space.
 * Crucially, distractor visual noise has 0 weight in physical coordinate latents.
 */
export function encodeLatent(state: WorldState, distractorIntensity: number = 0): number[] {
  // Features extracted by visual backbone:
  // 1. Rel vector Finger -> Block
  const f2bx = (state.block.x - state.finger.x) / 300;
  const f2by = (state.block.y - state.finger.y) / 300;

  // 2. Rel vector Block -> Target
  const b2tx = (state.target.x - state.block.x) / 300;
  const b2ty = (state.target.y - state.block.y) / 300;

  // 3. Orientation difference
  let angleDiff = state.target.angle - state.block.angle;
  while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
  while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
  const angleNorm = angleDiff / Math.PI;

  // 4. Finger velocity
  const fvx = state.finger.vx / 15;
  const fvy = state.finger.vy / 15;

  // 5. Block velocity
  const bSpeed = Math.hypot(state.block.vx, state.block.vy) / 10;

  const rawFeatures = [f2bx, f2by, b2tx, b2ty, angleNorm, fvx, fvy, bSpeed];

  // In JEPA, background distractor is discarded by invariance regularization (SIGReg)
  // Contrast this with pixel models where distractor creates huge noise
  const latent = new Array(LATENT_DIM);
  for (let i = 0; i < LATENT_DIM; i++) {
    let sum = 0;
    const row = PROJECTION_WEIGHTS[i];
    for (let j = 0; j < 8; j++) {
      sum += rawFeatures[j] * row[j];
    }
    // GELU-like activation: x * 0.5 * (1 + tanh(sqrt(2/pi) * (x + 0.044715 * x^3)))
    latent[i] = Math.tanh(sum * 1.2);
  }

  return latent;
}

/**
 * Compute detailed latent analysis for Transformer-Explainer style dashboard
 */
export function analyzeLatent(state: WorldState, distractorIntensity: number): LatentAnalysis {
  const latent = encodeLatent(state, distractorIntensity);
  const norm = Math.hypot(...latent);

  // Goal latent
  const goalWorld = cloneWorldState(state);
  goalWorld.block.x = state.target.x;
  goalWorld.block.y = state.target.y;
  goalWorld.block.angle = state.target.angle;
  const goalLatent = encodeLatent(goalWorld, 0);

  let distToGoal = 0;
  for (let i = 0; i < LATENT_DIM; i++) {
    distToGoal += (latent[i] - goalLatent[i]) ** 2;
  }
  distToGoal = Math.sqrt(distToGoal);

  // Invariance score: 100% invariant to background visual noise
  const distractorInvarianceScore = 100.0;

  // Latent 1-step prediction dummy
  const predictedNextLatent = latent.map((v, i) => v * 0.94 + 0.05 * Math.sin(i));

  return {
    dimValues: latent,
    norm,
    distToGoal,
    distractorInvarianceScore,
    predictedNextLatent,
  };
}

/**
 * Cost function in World Model Planning:
 * Evaluates how close the block reaches the target, orientation alignment,
 * and whether the finger efficiently pushes the block from the correct side.
 */
function evaluateTrajectoryCost(world: WorldState, initialWorld: WorldState, isDoorwayActive: boolean): number {
  const b = world.block;
  const t = world.target;
  const f = world.finger;

  const distToGoal = Math.hypot(b.x - t.x, b.y - t.y);

  // Angular difference cost
  let dAngle = Math.abs(t.angle - b.angle);
  while (dAngle > Math.PI) dAngle -= 2 * Math.PI;
  const angleCost = Math.abs(dAngle) * 20;

  // Penalty if finger is far from block (we want finger to push block)
  const fingerToBlock = Math.hypot(f.x - b.x, f.y - b.y);

  // Doorway / Maze waypoint heuristic if maze is on and target is in other room
  let mazePenalty = 0;
  if (isDoorwayActive) {
    const isBlockLeft = b.x < 320;
    const isTargetRight = t.x > 320;
    if (isBlockLeft && isTargetRight) {
      // Must pass through doorway y: 220
      const distToDoorway = Math.hypot(b.x - 320, b.y - 220);
      mazePenalty = distToDoorway * 1.5;
    }
  }

  // Desired push direction: vector from block to target
  // Finger should be on the OPPOSITE side of target relative to block
  const targetDirX = t.x - b.x;
  const targetDirY = t.y - b.y;
  const targetDist = Math.hypot(targetDirX, targetDirY) || 1;
  const desiredFingerX = b.x - (targetDirX / targetDist) * 45;
  const desiredFingerY = b.y - (targetDirY / targetDist) * 45;

  const fingerAlignmentCost = Math.hypot(f.x - desiredFingerX, f.y - desiredFingerY) * 0.6;

  return distToGoal * 2.0 + angleCost + fingerToBlock * 0.3 + fingerAlignmentCost + mazePenalty;
}

/**
 * Cross-Entropy Method (CEM) Planning in Latent World Model
 * Runs parallel candidate trajectory rollouts, computes top elite paths,
 * updates Gaussian distribution over actions, and converges on optimal trajectory.
 */
export function planWithCEM(
  currentState: WorldState,
  options: {
    horizon?: number;
    numSamples?: number;
    numElites?: number;
    iterations?: number;
    distractorIntensity?: number;
  } = {}
): CEMPlanResult {
  const startTime = performance.now();

  const horizon = options.horizon ?? 12;
  const numSamples = options.numSamples ?? 120;
  const numElites = options.numElites ?? 12;
  const iterations = options.iterations ?? 3;
  const distractorIntensity = options.distractorIntensity ?? 0;

  const isMaze = currentState.walls.length > 4;

  // Initial Gaussian distribution over actions: (H x 2) mean and std
  // Actions are continuous 2D impulse vectors (dx, dy)
  const mean: Vec2[] = Array.from({ length: horizon }, () => {
    // Bias initial action toward block position
    const dx = currentState.block.x - currentState.finger.x;
    const dy = currentState.block.y - currentState.finger.y;
    const len = Math.hypot(dx, dy) || 1;
    return {
      x: (dx / len) * 8,
      y: (dy / len) * 8,
    };
  });

  const std: Vec2[] = Array.from({ length: horizon }, () => ({ x: 10, y: 10 }));

  let allRollouts: Trajectory[] = [];
  let eliteRollouts: Trajectory[] = [];

  for (let iter = 0; iter < iterations; iter++) {
    const iterRollouts: Trajectory[] = [];

    for (let s = 0; s < numSamples; s++) {
      const actions: Vec2[] = [];
      const points = [];
      let simWorld = cloneWorldState(currentState);

      for (let t = 0; t < horizon; t++) {
        // Sample action from normal distribution N(mean[t], std[t])
        const ax = mean[t].x + (Math.random() * 2 - 1) * std[t].x;
        const ay = mean[t].y + (Math.random() * 2 - 1) * std[t].y;
        const action: Vec2 = { x: ax, y: ay };
        actions.push(action);

        // Step internal predictive world model
        simWorld = stepPhysics(simWorld, action, 0.45);

        points.push({
          fingerPos: { x: simWorld.finger.x, y: simWorld.finger.y },
          blockPos: { x: simWorld.block.x, y: simWorld.block.y },
          blockAngle: simWorld.block.angle,
          latentVec: encodeLatent(simWorld, distractorIntensity),
          cost: 0,
        });
      }

      // Compute trajectory terminal + cumulative cost
      const totalCost = evaluateTrajectoryCost(simWorld, currentState, isMaze);
      iterRollouts.push({
        points,
        actions,
        totalCost,
        isElite: false,
        isBest: false,
      });
    }

    // Sort by cost ascending (lower cost is better)
    iterRollouts.sort((a, b) => a.totalCost - b.totalCost);

    // Pick elite trajectories
    eliteRollouts = iterRollouts.slice(0, numElites);
    eliteRollouts.forEach((r) => (r.isElite = true));

    // Update mean and std based on elite set (Cross-Entropy update)
    for (let t = 0; t < horizon; t++) {
      let sumX = 0;
      let sumY = 0;
      for (const elite of eliteRollouts) {
        sumX += elite.actions[t].x;
        sumY += elite.actions[t].y;
      }
      const newMeanX = sumX / numElites;
      const newMeanY = sumY / numElites;

      let varX = 0;
      let varY = 0;
      for (const elite of eliteRollouts) {
        varX += (elite.actions[t].x - newMeanX) ** 2;
        varY += (elite.actions[t].y - newMeanY) ** 2;
      }
      const newStdX = Math.sqrt(varX / numElites) + 0.5;
      const newStdY = Math.sqrt(varY / numElites) + 0.5;

      // Polyak smoothing
      const alpha = 0.7;
      mean[t].x = alpha * newMeanX + (1 - alpha) * mean[t].x;
      mean[t].y = alpha * newMeanY + (1 - alpha) * mean[t].y;
      std[t].x = alpha * newStdX + (1 - alpha) * std[t].x;
      std[t].y = alpha * newStdY + (1 - alpha) * std[t].y;
    }

    allRollouts = iterRollouts;
  }

  const bestTrajectory = eliteRollouts[0];
  bestTrajectory.isBest = true;

  const computeTimeMs = performance.now() - startTime;

  return {
    rollouts: allRollouts,
    bestTrajectory,
    eliteTrajectories: eliteRollouts,
    iteration: iterations,
    computeTimeMs,
  };
}
