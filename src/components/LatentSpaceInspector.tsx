import React, { useState } from 'react';
import { LatentAnalysis, CEMPlanResult } from '../types';
import { Binary, Zap } from './Icons';

interface LatentSpaceInspectorProps {
  latentAnalysis: LatentAnalysis;
  planResult: CEMPlanResult | null;
  distractorIntensity: number;
}

export const LatentSpaceInspector: React.FC<LatentSpaceInspectorProps> = ({
  latentAnalysis,
  planResult,
  distractorIntensity,
}) => {
  const [hoveredDim, setHoveredDim] = useState<number | null>(null);

  return (
    <div className="mistral-panel" style={{ border: '1px solid var(--border-stark)' }}>
      <div className="mistral-panel-header">
        <div className="mistral-panel-title">
          <Binary size={15} /> JEPA Latent Representation Space
        </div>
        <div className="badge-tag badge-orange">
          DIM: 32 (128 BYTES)
        </div>
      </div>

      {/* Latent Vector Heatmap Grid */}
      <div style={{ marginBottom: 16 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 6,
          fontFamily: 'var(--font-mono)',
          fontSize: 11
        }}>
          <span style={{ fontWeight: 700 }}>
            CURRENT LATENT EMBEDDING [z_t = E_phi(x_t)]
          </span>
          <span style={{ color: 'var(--text-muted)' }}>
            {hoveredDim !== null
              ? `DIM [${hoveredDim}]: ${latentAnalysis.dimValues[hoveredDim].toFixed(4)}`
              : 'HOVER CELLS TO INSPECT ACTIVATIONS'}
          </span>
        </div>

        <div className="matrix-grid">
          {latentAnalysis.dimValues.map((val, idx) => {
            // Color based on value [-1, 1]
            const isPositive = val >= 0;
            const intensity = Math.min(1, Math.abs(val));
            const bg = isPositive
              ? `rgba(255, 91, 0, ${intensity * 0.85 + 0.1})`
              : `rgba(0, 0, 0, ${intensity * 0.85 + 0.1})`;
            const textColor = intensity > 0.45 ? '#FFFFFF' : '#000000';

            return (
              <div
                key={idx}
                className="matrix-cell"
                onMouseEnter={() => setHoveredDim(idx)}
                onMouseLeave={() => setHoveredDim(null)}
                style={{
                  backgroundColor: bg,
                  color: textColor,
                  border: hoveredDim === idx ? '1px solid #000000' : 'none',
                }}
              >
                {val.toFixed(1)}
              </div>
            );
          })}
        </div>
      </div>

      {/* Core Comparative Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 10,
        marginBottom: 16
      }}>
        <div className="stat-box">
          <div className="stat-label">Dist to Goal L2</div>
          <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>
            {latentAnalysis.distToGoal.toFixed(3)}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
            ||z_T - z_goal||_2
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-label">Latent L2 Norm</div>
          <div className="stat-value">
            {latentAnalysis.norm.toFixed(3)}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
            SIGReg Regularized
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-label">Invariance Score</div>
          <div className="stat-value" style={{ color: '#008844' }}>
            {latentAnalysis.distractorInvarianceScore.toFixed(0)}%
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
            0% Distractor Leak
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-label">Compute per Plan</div>
          <div className="stat-value">
            {planResult ? `${planResult.computeTimeMs.toFixed(1)}ms` : '0ms'}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
            120 Rollouts x 12 Horizon
          </div>
        </div>
      </div>

      {/* Why JEPA Wins Card */}
      <div style={{
        border: '1px solid var(--border-stark)',
        backgroundColor: distractorIntensity > 0 ? 'var(--accent-orange-bg)' : 'var(--bg-main)',
        padding: '12px 14px',
        borderLeft: '4px solid var(--accent-orange)',
        fontFamily: 'var(--font-mono)',
        fontSize: 11
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
          <Zap size={14} color="var(--accent-orange)" />
          <span>JEPA VS GENERATIVE PIXEL COMPARISON</span>
        </div>
        <div style={{ color: 'var(--text-main)', lineHeight: 1.4 }}>
          <strong>State Memory:</strong> Latent vector is only <strong>32 floats (128 bytes)</strong> vs <strong>64x64x3 RGB pixels (49,152 bytes)</strong>.<br />
          <strong>Visual Distractor:</strong> {distractorIntensity > 0 ? (
            <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>
              Visual noise active ({Math.round(distractorIntensity * 100)}%). Latent representation remains 100% stable; physical trajectory unchanged.
            </span>
          ) : (
            'Try sliding the "Visual Distractor" slider above to watch how background shifts fail to distract the JEPA planner.'
          )}
        </div>
      </div>
    </div>
  );
};
