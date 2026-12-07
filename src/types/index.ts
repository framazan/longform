export interface Vec2 {
  x: number;
  y: number;
}

export interface Wall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface FingerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export interface TBlockState {
  x: number;
  y: number;
  angle: number; // in radians
  vx: number;
  vy: number;
  vAngle: number;
  // Dimensions
  barWidth: number;   // Top horizontal bar width (e.g. 70)
  barHeight: number;  // Top horizontal bar thickness (e.g. 20)
  stemWidth: number;  // Vertical stem width (e.g. 20)
  stemHeight: number; // Vertical stem height (e.g. 50)
}

export interface TargetState {
  x: number;
  y: number;
  angle: number;
}

export interface WorldState {
  finger: FingerState;
  block: TBlockState;
  target: TargetState;
  walls: Wall[];
  arenaWidth: number;
  arenaHeight: number;
  stepCount: number;
}

export interface TrajectoryPoint {
  fingerPos: Vec2;
  blockPos: Vec2;
  blockAngle: number;
  latentVec: number[];
  cost: number;
}

export interface Trajectory {
  points: TrajectoryPoint[];
  actions: Vec2[];
  totalCost: number;
  isElite: boolean;
  isBest: boolean;
}

export interface CEMPlanResult {
  rollouts: Trajectory[];
  bestTrajectory: Trajectory;
  eliteTrajectories: Trajectory[];
  iteration: number;
  computeTimeMs: number;
}

export interface LatentAnalysis {
  dimValues: number[]; // 32 values
  norm: number;
  distToGoal: number;
  distractorInvarianceScore: number;
  predictedNextLatent: number[];
}

export type ArenaMode = 'open' | 'maze';
