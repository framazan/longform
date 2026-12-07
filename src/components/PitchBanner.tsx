import React from 'react';
import { Sparkles, EyeOff, Move3d } from './Icons';

interface PitchBannerProps {
  activeStep: number;
  onSelectStep: (step: number) => void;
}

export const PitchBanner: React.FC<PitchBannerProps> = ({ activeStep, onSelectStep }) => {
  const steps = [
    {
      id: 1,
      title: '1. The Pixel Energy Trap',
      badge: 'Generative AI Limitation',
      desc: 'Normal video/diffusion AI wastes immense compute trying to paint every wallpaper texture and floor pixel before taking a step. Predicting useless visual details makes real-time planning impossible on normal hardware.',
      icon: <EyeOff size={16} />
    },
    {
      id: 2,
      title: '2. The JEPA Breakthrough',
      badge: 'Joint-Embedding Predictive Architecture',
      desc: 'LeWorldModel has no instructions and no map. It watches pixels, extracts physical embeddings, and silently evaluates 120+ candidate move sequences in ~18ms—completely ignoring background visual noise.',
      icon: <Sparkles size={16} />
    },
    {
      id: 3,
      title: '3. Zero-Shot Live Adaptation',
      badge: 'Interactive Wow Factor',
      desc: 'Click & drag the orange target or drop the T-block into an obstacle corner. Watch the latent planner immediately discard invalid paths and find a new multi-step contact plan in real time.',
      icon: <Move3d size={16} />
    }
  ];

  return (
    <section style={{
      maxWidth: 1400,
      margin: '0 auto',
      padding: '20px 24px 0 24px'
    }}>
      <div style={{
        border: '1px solid var(--border-stark)',
        backgroundColor: 'var(--bg-card)',
        padding: '16px 20px',
        marginBottom: 20
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: 10,
          marginBottom: 14
        }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase' }}>
            Presentation Guide // The 3-Step Room Pitch
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            CLICK A CARD TO EMPHASIZE
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 14
        }}>
          {steps.map((s) => {
            const isActive = activeStep === s.id;
            return (
              <div
                key={s.id}
                onClick={() => onSelectStep(s.id)}
                className={`step-item ${isActive ? 'active' : ''}`}
                style={{
                  cursor: 'pointer',
                  border: isActive ? '2px solid #000000' : '1px solid var(--border-subtle)',
                  backgroundColor: isActive ? 'var(--bg-main)' : 'var(--bg-card)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div className="step-number" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {s.icon} {s.title}
                  </div>
                  <span className={`badge-tag ${isActive ? 'badge-orange' : 'badge-outline'}`} style={{ fontSize: 9 }}>
                    {s.badge}
                  </span>
                </div>
                <div className="step-desc">
                  {s.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
