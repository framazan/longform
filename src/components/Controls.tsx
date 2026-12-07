import React from 'react';
import { Play, Pause, StepForward, RotateCcw, Layers, ShieldCheck } from './Icons';
import { ArenaMode } from '../types';

interface ControlsProps {
  isRunning: boolean;
  onToggleRun: () => void;
  onStepOnce: () => void;
  onReset: () => void;
  arenaMode: ArenaMode;
  onToggleArenaMode: () => void;
  showGhostTrajectories: boolean;
  onToggleGhostTrajectories: () => void;
  horizon: number;
  onChangeHorizon: (h: number) => void;
  numSamples: number;
  onChangeNumSamples: (n: number) => void;
  distractorIntensity: number;
  onChangeDistractor: (d: number) => void;
}

export const Controls: React.FC<ControlsProps> = ({
  isRunning,
  onToggleRun,
  onStepOnce,
  onReset,
  arenaMode,
  onToggleArenaMode,
  showGhostTrajectories,
  onToggleGhostTrajectories,
  horizon,
  onChangeHorizon,
  numSamples,
  onChangeNumSamples,
  distractorIntensity,
  onChangeDistractor,
}) => {
  return (
    <div style={{
      border: '1px solid var(--border-stark)',
      backgroundColor: 'var(--bg-card)',
      padding: '16px 20px',
    }}>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        borderBottom: '1px solid var(--border-light)',
        paddingBottom: 14,
        marginBottom: 16
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {/* Main Action Button */}
          <button
            onClick={onToggleRun}
            className={`btn ${isRunning ? 'btn-outline' : ''}`}
            style={{ minWidth: 150 }}
          >
            {isRunning ? (
              <>
                <Pause size={14} /> PAUSE EXECUTION
              </>
            ) : (
              <>
                <Play size={14} fill="currentColor" /> AUTO-PLAN & RUN
              </>
            )}
          </button>

          <button
            onClick={onStepOnce}
            className="btn btn-outline"
            disabled={isRunning}
          >
            <StepForward size={14} /> STEP 1 MOVE
          </button>

          <button
            onClick={onReset}
            className="btn btn-outline"
          >
            <RotateCcw size={14} /> RESET ARENA
          </button>
        </div>

        {/* Mode Toggles */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            onClick={onToggleArenaMode}
            className="btn btn-outline btn-small"
          >
            <Layers size={12} /> ARENA: {arenaMode === 'maze' ? 'TWO-ROOM MAZE' : 'OPEN ARENA'}
          </button>

          <button
            onClick={onToggleGhostTrajectories}
            className={`btn btn-small ${showGhostTrajectories ? 'btn-accent' : 'btn-outline'}`}
          >
            {showGhostTrajectories ? 'HIDE GHOST PATHS' : 'SHOW 120 GHOST PATHS'}
          </button>
        </div>
      </div>

      {/* Sliders & Parameters */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 20
      }}>
        {/* Planning Horizon */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700 }}>
              PLANNING HORIZON (H)
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--accent-orange)' }}>
              {horizon} STEPS
            </span>
          </div>
          <input
            type="range"
            min={6}
            max={20}
            step={1}
            value={horizon}
            onChange={(e) => onChangeHorizon(Number(e.target.value))}
          />
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Lookahead steps imagined into future
          </div>
        </div>

        {/* CEM Candidate Rollouts */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700 }}>
              CEM CANDIDATES (K)
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--accent-orange)' }}>
              {numSamples} ROLLOUTS
            </span>
          </div>
          <input
            type="range"
            min={40}
            max={240}
            step={20}
            value={numSamples}
            onChange={(e) => onChangeNumSamples(Number(e.target.value))}
          />
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Parallel futures simulated per iteration
          </div>
        </div>

        {/* Distractor Visual Noise Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={13} /> VISUAL DISTRACTOR
            </span>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              fontWeight: 700,
              color: distractorIntensity > 0 ? 'var(--accent-orange)' : 'var(--text-muted)'
            }}>
              {distractorIntensity === 0 ? 'OFF (CLEAN)' : `${Math.round(distractorIntensity * 100)}% NOISE`}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={distractorIntensity}
            onChange={(e) => onChangeDistractor(Number(e.target.value))}
          />
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            JEPA filters this out completely (SIGReg)
          </div>
        </div>
      </div>
    </div>
  );
};
