import React, { useRef, useEffect, useState, useCallback } from 'react';
import { WorldState, CEMPlanResult } from '../types';
import { getTBlockBoxes } from '../sim/physics';
import { Crosshair, Shuffle } from './Icons';

interface SimulationCanvasProps {
  worldState: WorldState;
  planResult: CEMPlanResult | null;
  distractorIntensity: number;
  showGhostTrajectories: boolean;
  onUpdateTargetPos: (x: number, y: number) => void;
  onUpdateBlockPos: (x: number, y: number) => void;
  onUpdateFingerPos: (x: number, y: number) => void;
  onRandomizeGoal: () => void;
}

type DragTarget = 'target' | 'block' | 'finger' | null;

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({
  worldState,
  planResult,
  distractorIntensity,
  showGhostTrajectories,
  onUpdateTargetPos,
  onUpdateBlockPos,
  onUpdateFingerPos,
  onRandomizeGoal,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragItem, setDragItem] = useState<DragTarget>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  // Helper to convert mouse event to canvas coordinates
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoords(e);

    // 1. Check Target hit (radius ~35)
    if (Math.hypot(x - worldState.target.x, y - worldState.target.y) < 45) {
      setDragItem('target');
      return;
    }

    // 2. Check Block hit (radius ~40)
    if (Math.hypot(x - worldState.block.x, y - worldState.block.y) < 45) {
      setDragItem('block');
      return;
    }

    // 3. Check Finger hit (radius ~22)
    if (Math.hypot(x - worldState.finger.x, y - worldState.finger.y) < 30) {
      setDragItem('finger');
      return;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);
    setMousePos(coords);

    if (!dragItem) return;

    if (dragItem === 'target') {
      onUpdateTargetPos(coords.x, coords.y);
    } else if (dragItem === 'block') {
      onUpdateBlockPos(coords.x, coords.y);
    } else if (dragItem === 'finger') {
      onUpdateFingerPos(coords.x, coords.y);
    }
  };

  const handleMouseUp = () => {
    setDragItem(null);
  };

  // Main Canvas Render Loop
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // 1. Clear background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // 1b. If distractor visual noise is active, render dynamic pattern
    if (distractorIntensity > 0) {
      const time = performance.now() * 0.002;
      const step = 20;
      ctx.save();
      for (let x = 0; x < w; x += step) {
        for (let y = 0; y < h; y += step) {
          const val = Math.sin(x * 0.04 + time) * Math.cos(y * 0.04 - time);
          if (val > 0.4) {
            ctx.fillStyle = `rgba(255, 91, 0, ${0.04 * distractorIntensity})`;
            ctx.fillRect(x, y, step, step);
          } else if (val < -0.4) {
            ctx.fillStyle = `rgba(0, 0, 0, ${0.03 * distractorIntensity})`;
            ctx.fillRect(x, y, step, step);
          }
        }
      }
      ctx.restore();
    }

    // 2. Draw Precision Engineering Grid (Mistral technical look)
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = '#E8E5DD';
    const gridSize = 40;
    for (let x = gridSize; x < w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = gridSize; y < h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Crosshairs on intersections
    ctx.fillStyle = '#C2BEB5';
    for (let x = gridSize * 2; x < w; x += gridSize * 2) {
      for (let y = gridSize * 2; y < h; y += gridSize * 2) {
        ctx.fillRect(x - 2, y, 5, 1);
        ctx.fillRect(x, y - 2, 1, 5);
      }
    }

    // 3. Draw Arena Walls
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#000000';
    for (const wall of worldState.walls) {
      ctx.beginPath();
      ctx.moveTo(wall.x1, wall.y1);
      ctx.lineTo(wall.x2, wall.y2);
      ctx.stroke();
    }

    // 4. Draw CEM "Imagination Tree" (Ghost Trajectories)
    if (showGhostTrajectories && planResult && planResult.rollouts.length > 0) {
      // 4a. All non-elite candidate rollouts (faint gray)
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = 'rgba(160, 160, 160, 0.25)';
      for (const r of planResult.rollouts) {
        if (r.isElite) continue;
        ctx.beginPath();
        ctx.moveTo(worldState.finger.x, worldState.finger.y);
        for (const pt of r.points) {
          ctx.lineTo(pt.fingerPos.x, pt.fingerPos.y);
        }
        ctx.stroke();
      }

      // 4b. Elite candidate rollouts (Mistral Orange)
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 91, 0, 0.6)';
      for (const r of planResult.eliteTrajectories) {
        if (r.isBest) continue;
        ctx.beginPath();
        ctx.moveTo(worldState.finger.x, worldState.finger.y);
        for (const pt of r.points) {
          ctx.lineTo(pt.fingerPos.x, pt.fingerPos.y);
        }
        ctx.stroke();
      }

      // 4c. Best chosen trajectory (Solid pitch black with nodes)
      if (planResult.bestTrajectory) {
        const best = planResult.bestTrajectory;
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(worldState.finger.x, worldState.finger.y);
        for (const pt of best.points) {
          ctx.lineTo(pt.fingerPos.x, pt.fingerPos.y);
        }
        ctx.stroke();

        // Nodes on best path
        best.points.forEach((pt, idx) => {
          ctx.fillStyle = idx === best.points.length - 1 ? '#FF5B00' : '#000000';
          ctx.fillRect(pt.fingerPos.x - 2, pt.fingerPos.y - 2, 5, 5);
        });

        // Predicted block movement trajectory
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#FF5B00';
        ctx.beginPath();
        ctx.moveTo(worldState.block.x, worldState.block.y);
        for (const pt of best.points) {
          ctx.lineTo(pt.blockPos.x, pt.blockPos.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 5. Draw Target T-Block Silhouette
    drawTBlock(ctx, {
      x: worldState.target.x,
      y: worldState.target.y,
      angle: worldState.target.angle,
      barWidth: worldState.block.barWidth,
      barHeight: worldState.block.barHeight,
      stemWidth: worldState.block.stemWidth,
      stemHeight: worldState.block.stemHeight,
      isTarget: true,
    });

    // 6. Draw Actual Physics T-Block
    drawTBlock(ctx, {
      x: worldState.block.x,
      y: worldState.block.y,
      angle: worldState.block.angle,
      barWidth: worldState.block.barWidth,
      barHeight: worldState.block.barHeight,
      stemWidth: worldState.block.stemWidth,
      stemHeight: worldState.block.stemHeight,
      isTarget: false,
    });

    // 7. Draw Robot Finger
    const f = worldState.finger;
    ctx.save();
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#000000';
    ctx.stroke();

    // Center focal dot
    ctx.beginPath();
    ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#FF5B00';
    ctx.fill();

    // Label
    ctx.fillStyle = '#000000';
    ctx.font = '600 10px IBM Plex Mono, monospace';
    ctx.fillText('AGENT', f.x - 16, f.y - 18);
    ctx.restore();

    // 8. Distance line between block and target
    ctx.save();
    ctx.setLineDash([2, 4]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#999999';
    ctx.beginPath();
    ctx.moveTo(worldState.block.x, worldState.block.y);
    ctx.lineTo(worldState.target.x, worldState.target.y);
    ctx.stroke();
    ctx.restore();

  }, [worldState, planResult, distractorIntensity, showGhostTrajectories]);

  useEffect(() => {
    let animId: number;
    const loop = () => {
      render();
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [render]);

  return (
    <div className="canvas-wrapper">
      {/* Top Banner inside canvas */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderBottom: '1px solid var(--border-stark)',
        padding: '6px 14px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
        fontFamily: 'var(--font-mono)',
        fontSize: 11
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="badge-tag">TOP-DOWN 2D SIMULATOR</span>
          {dragItem ? (
            <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>
              [DRAGGING {dragItem.toUpperCase()} // LIVE REPLANNING]
            </span>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>
              CLICK & DRAG OBJECTS TO TEST LIVE ADAPTATION
            </span>
          )}
        </div>

        <button
          onClick={onRandomizeGoal}
          className="btn btn-outline btn-small"
          style={{ height: 24, padding: '0 8px' }}
        >
          <Shuffle size={11} /> RANDOMIZE TARGET
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={worldState.arenaWidth}
        height={worldState.arenaHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          cursor: dragItem ? 'grabbing' : 'crosshair'
        }}
      />

      {/* Bottom coordinate readout */}
      <div style={{
        backgroundColor: 'var(--bg-main)',
        borderTop: '1px solid var(--border-stark)',
        padding: '6px 12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        color: 'var(--text-muted)'
      }}>
        <div>
          BLOCK: ({Math.round(worldState.block.x)}, {Math.round(worldState.block.y)}) |
          TARGET: ({Math.round(worldState.target.x)}, {Math.round(worldState.target.y)}) |
          FINGER: ({Math.round(worldState.finger.x)}, {Math.round(worldState.finger.y)})
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Crosshair size={12} />
          <span>CURSOR: ({mousePos ? `${Math.round(mousePos.x)}, ${Math.round(mousePos.y)}` : '--, --'})</span>
        </div>
      </div>
    </div>
  );
};

function drawTBlock(
  ctx: CanvasRenderingContext2D,
  params: {
    x: number;
    y: number;
    angle: number;
    barWidth: number;
    barHeight: number;
    stemWidth: number;
    stemHeight: number;
    isTarget: boolean;
  }
) {
  const { x, y, angle, barWidth, barHeight, stemWidth, stemHeight, isTarget } = params;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const barOffset = -18;
  const stemOffset = 18;

  if (isTarget) {
    // Translucent Target Silhouette
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#FF5B00';
    ctx.fillStyle = 'rgba(255, 91, 0, 0.12)';

    // Bar
    ctx.strokeRect(-barWidth / 2, barOffset - barHeight / 2, barWidth, barHeight);
    ctx.fillRect(-barWidth / 2, barOffset - barHeight / 2, barWidth, barHeight);

    // Stem
    ctx.strokeRect(-stemWidth / 2, stemOffset - stemHeight / 2, stemWidth, stemHeight);
    ctx.fillRect(-stemWidth / 2, stemOffset - stemHeight / 2, stemWidth, stemHeight);

    ctx.setLineDash([]);
    ctx.fillStyle = '#FF5B00';
    ctx.font = '700 9px IBM Plex Mono, monospace';
    ctx.fillText('TARGET SLOT', -28, 4);
  } else {
    // Physical Solid T-Block
    ctx.fillStyle = '#1A1A1A';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;

    // Crossbar
    ctx.fillRect(-barWidth / 2, barOffset - barHeight / 2, barWidth, barHeight);
    ctx.strokeRect(-barWidth / 2, barOffset - barHeight / 2, barWidth, barHeight);

    // Stem
    ctx.fillRect(-stemWidth / 2, stemOffset - stemHeight / 2, stemWidth, stemHeight);
    ctx.strokeRect(-stemWidth / 2, stemOffset - stemHeight / 2, stemWidth, stemHeight);

    // Center of mass indicator
    ctx.fillStyle = '#FF5B00';
    ctx.fillRect(-2, -2, 5, 5);

    // Label
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 9px IBM Plex Mono, monospace';
    ctx.fillText('T-BLOCK', -18, barOffset + 3);
  }

  ctx.restore();
}
