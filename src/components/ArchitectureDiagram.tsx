import React, { useState } from 'react';
import { Network, ArrowRight } from './Icons';

export const ArchitectureDiagram: React.FC = () => {
  const [selectedBlock, setSelectedBlock] = useState<string>('encoder');

  const blocks: Record<string, { title: string; shape: string; params: string; desc: string }> = {
    input: {
      title: 'Observation Frame (x_t)',
      shape: '[B, 3, 64, 64] RGB Image',
      params: 'Raw Sensory Input',
      desc: 'Top-down RGB camera feed of the arena. Contains robot finger position, T-block orientation, goal outline, and any background clutter/colors.',
    },
    encoder: {
      title: 'Context Visual Encoder E_phi',
      shape: '[B, 32] Latent Vector s_t',
      params: '~4.5M Parameters (ConvNet / ViT-Tiny)',
      desc: 'Compresses high-dimensional visual pixels into an abstract physical state embedding. By virtue of SIGReg (isotropic Gaussian regularization), it maps redundant pixels and background textures to invariant zero-variance subspaces.',
    },
    action: {
      title: 'Action Sequence (a_t ... a_{t+H})',
      shape: '[B, H, 2] Impulses (dx, dy)',
      params: 'Continuous 2D Control',
      desc: 'Motor command impulses applied to the robot finger. Sampled during Cross-Entropy Method (CEM) planning from a Gaussian distribution.',
    },
    predictor: {
      title: 'Latent Transition Predictor T_theta',
      shape: '[B, 32] Next Latent s_{t+1}',
      params: '~10.7M Parameters (Transformer / ResNet Blocks)',
      desc: 'Predicts the future latent embedding directly from current embedding s_t and action a_t WITHOUT ever generating future pixels. Fast, compact, and perfectly conditioned on physical interaction.',
    },
    cost: {
      title: 'Goal Distance Objective L(s_T, s_goal)',
      shape: 'Scalar Cost per Trajectory',
      params: 'Zero-Param Distance Metric',
      desc: 'Calculates the L2/cosine distance in latent space between the final imagined state s_T and target state s_goal. Lowest-cost trajectory is selected as the optimal physical plan.',
    },
  };

  return (
    <div className="mistral-panel" style={{ border: '1px solid var(--border-stark)' }}>
      <div className="mistral-panel-header">
        <div className="mistral-panel-title">
          <Network size={15} /> LeWorldModel Architecture Pipeline
        </div>
        <div className="badge-tag">
          JEPA DATAFLOW
        </div>
      </div>

      {/* Visual Dataflow Pipeline */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
        padding: '12px 0',
        borderBottom: '1px solid var(--border-light)',
        marginBottom: 16
      }}>
        {Object.entries(blocks).map(([key, info], idx) => {
          const isSelected = selectedBlock === key;
          return (
            <React.Fragment key={key}>
              <div
                onClick={() => setSelectedBlock(key)}
                style={{
                  border: isSelected ? '2px solid #000000' : '1px solid var(--border-stark)',
                  backgroundColor: isSelected ? 'var(--text-main)' : 'var(--bg-main)',
                  color: isSelected ? '#FFFFFF' : 'var(--text-main)',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  flex: '1 1 auto',
                  minWidth: 140,
                }}
              >
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  color: isSelected ? 'var(--accent-orange)' : 'var(--text-muted)',
                  fontWeight: 700,
                  textTransform: 'uppercase'
                }}>
                  STEP 0{idx + 1}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700 }}>
                  {info.title.split(' (')[0]}
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  color: isSelected ? '#DDDDDD' : 'var(--text-dim)',
                  marginTop: 2
                }}>
                  {info.shape}
                </div>
              </div>

              {idx < Object.entries(blocks).length - 1 && (
                <ArrowRight size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Selected Block Detailed Breakdown */}
      {selectedBlock && blocks[selectedBlock] && (
        <div style={{
          backgroundColor: 'var(--bg-main)',
          border: '1px solid var(--border-stark)',
          padding: 16
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>
              {blocks[selectedBlock].title}
            </div>
            <span className="badge-tag badge-orange">
              {blocks[selectedBlock].params}
            </span>
          </div>

          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
            TENSOR SHAPE: <strong style={{ color: '#000000' }}>{blocks[selectedBlock].shape}</strong>
          </div>

          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
            {blocks[selectedBlock].desc}
          </p>
        </div>
      )}
    </div>
  );
};
