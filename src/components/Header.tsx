import React from 'react';
import { Cpu, Zap, Activity } from './Icons';

export const Header: React.FC = () => {
  return (
    <header style={{
      borderBottom: '1px solid var(--border-stark)',
      backgroundColor: 'var(--bg-card)',
      padding: '16px 24px',
    }}>
      <div style={{
        maxWidth: 1400,
        margin: '0 auto',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              backgroundColor: '#000000',
              color: '#FFFFFF',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              fontWeight: 800,
              padding: '3px 8px',
              letterSpacing: '0.08em'
            }}>
              MISTRAL // BRUTALIST
            </span>
            <span className="badge-tag badge-orange">
              JEPA WORLD MODEL
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
              arXiv:2603.19312
            </span>
          </div>
          <h1 style={{
            margin: '6px 0 2px 0',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            fontFamily: 'var(--font-sans)',
            textTransform: 'uppercase'
          }}>
            LeWorldModel <span style={{ color: 'var(--accent-orange)' }}>//</span> Explainer
          </h1>
          <p style={{
            margin: 0,
            fontSize: 12,
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)'
          }}>
            Stable End-to-End Joint-Embedding Predictive Architecture from Pixels (~15M params)
          </p>
        </div>

        {/* Runtime Diagnostics */}
        <div style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap'
        }}>
          <div className="stat-box" style={{ padding: '6px 12px' }}>
            <div className="stat-label" style={{ fontSize: 9, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Cpu size={11} /> Footprint
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>
              15.2M <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>(~28 MB)</span>
            </div>
          </div>

          <div className="stat-box" style={{ padding: '6px 12px' }}>
            <div className="stat-label" style={{ fontSize: 9, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Zap size={11} /> Planning Speed
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--accent-orange)' }}>
              ~18 ms <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>(In-Browser)</span>
            </div>
          </div>

          <div className="stat-box" style={{ padding: '6px 12px' }}>
            <div className="stat-label" style={{ fontSize: 9, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Activity size={11} /> Host RAM
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>
              &lt; 65 MB <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>(8GB Ready)</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
