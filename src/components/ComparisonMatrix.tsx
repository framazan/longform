import React from 'react';
import { Table, Check, X } from './Icons';

export const ComparisonMatrix: React.FC = () => {
  return (
    <div className="mistral-panel" style={{ border: '1px solid var(--border-stark)' }}>
      <div className="mistral-panel-header">
        <div className="mistral-panel-title">
          <Table size={15} /> World Model Paradigm Comparison
        </div>
        <div className="badge-tag">
          BENCHMARK SPECIFICATION
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          textAlign: 'left'
        }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '2px solid #000000' }}>
              <th style={{ padding: '10px 12px', border: '1px solid var(--border-stark)' }}>ARCHITECTURAL METRIC</th>
              <th style={{ padding: '10px 12px', border: '1px solid var(--border-stark)', backgroundColor: '#000000', color: '#FFFFFF' }}>
                LE-WORLD-MODEL (JEPA)
              </th>
              <th style={{ padding: '10px 12px', border: '1px solid var(--border-stark)' }}>
                AUTOREGRESSIVE (PIXEL)
              </th>
              <th style={{ padding: '10px 12px', border: '1px solid var(--border-stark)' }}>
                DIFFUSION WORLD MODEL
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', fontWeight: 700 }}>
                Model Parameter Count
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: 'var(--accent-orange)', fontWeight: 700 }}>
                ~15 Million (Tiny)
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)' }}>
                100M – 1 Billion+
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)' }}>
                500M – 3 Billion+
              </td>
            </tr>

            <tr style={{ backgroundColor: 'var(--bg-main)' }}>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', fontWeight: 700 }}>
                Planning Horizon Cost (120 rollouts)
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: 'var(--accent-orange)', fontWeight: 700 }}>
                ~18 ms (Real-time in browser)
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)' }}>
                ~45 – 120 seconds
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)' }}>
                ~3 – 8 minutes
              </td>
            </tr>

            <tr>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', fontWeight: 700 }}>
                Runs on 8GB RAM Laptop
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: '#008844', fontWeight: 700 }}>
                <Check size={14} style={{ verticalAlign: 'middle' }} /> YES (&lt;65 MB RAM)
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: '#CC0000' }}>
                <X size={14} style={{ verticalAlign: 'middle' }} /> Requires High-End GPU
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: '#CC0000' }}>
                <X size={14} style={{ verticalAlign: 'middle' }} /> Requires High-End GPU
              </td>
            </tr>

            <tr style={{ backgroundColor: 'var(--bg-main)' }}>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', fontWeight: 700 }}>
                Visual Distractor Robustness
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: '#008844', fontWeight: 700 }}>
                100% Invariant (Ignores noise)
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: '#CC8800' }}>
                Hallucinates pixel artifacts
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: '#CC8800' }}>
                Wastes denoising steps
              </td>
            </tr>

            <tr>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', fontWeight: 700 }}>
                Representation Stability
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)', color: 'var(--accent-orange)', fontWeight: 700 }}>
                Stable (SIGReg Loss)
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)' }}>
                Error compounding drift
              </td>
              <td style={{ padding: '8px 12px', border: '1px solid var(--border-stark)' }}>
                Mode collapse risk
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
