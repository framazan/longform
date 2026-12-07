import { useRef, useState } from 'react';
import { useScrollProgress } from './scrollProgress';

type Node = { id: string; name: string; glyph: string; detail: string; column: number; row: number; tone?: 'target' | 'loss' };

const training: Node[] = [
  { id: 'clip', name: 'Video clip', glyph: 'clip', column: 2, row: 1, detail: 'The input is sampled in space and time. V-JEPA 2 uses tubelets with a two-frame depth and a 16 × 16 pixel footprint.' },
  { id: 'mask', name: 'Visible tubelets', glyph: 'mask', column: 1, row: 2, detail: 'Blocks of tubelets are withheld from the context branch. Their positions remain known.' },
  { id: 'full', name: 'Full clip', glyph: 'clip', column: 3, row: 2, tone: 'target', detail: 'The target branch sees all tubelets, including the regions masked from the context encoder.' },
  { id: 'context', name: 'Context encoder', glyph: 'encoder', column: 1, row: 3, detail: 'A vision transformer maps the visible tubelets to feature vectors. Attention connects information across time and space.' },
  { id: 'target', name: 'Target encoder', glyph: 'encoder', column: 3, row: 3, tone: 'target', detail: 'A slowly updated copy of the context encoder turns the full clip into target features. The loss has no direct gradient into this branch.' },
  { id: 'predictor', name: 'Predictor', glyph: 'predict', column: 1, row: 4, detail: 'The predictor receives visible embeddings and learned tokens marking missing positions. It estimates the feature vectors at those positions.' },
  { id: 'targets', name: 'Target features', glyph: 'target', column: 3, row: 4, tone: 'target', detail: 'Only the teacher’s vectors at the hidden positions are kept for the loss. They have the same shape as the predicted features.' },
  { id: 'loss', name: 'Feature loss', glyph: 'loss', column: 2, row: 5, tone: 'loss', detail: 'The loss measures absolute differences between the predicted and target vectors. Gradients update the predictor and context encoder. A moving average then updates the target encoder.' },
];

const control: Node[] = [
  { id: 'observations', name: 'Video history', glyph: 'clip', column: 1, row: 1, detail: 'Recent frames record what the robot and its surroundings looked like before the proposed command.' },
  { id: 'goal', name: 'Image goal', glyph: 'clip', column: 3, row: 1, tone: 'target', detail: 'An image of the desired arrangement gives the planner a target it can score against.' },
  { id: 'frozen', name: 'Frozen encoder', glyph: 'encoder', column: 1, row: 2, detail: 'The pretrained encoder turns the current observation into features. Its weights stay fixed during action-conditioned training.' },
  { id: 'goalFeatures', name: 'Goal features', glyph: 'target', column: 3, row: 2, tone: 'target', detail: 'The same visual encoder converts the goal image to features that can be compared with predicted future observations.' },
  { id: 'actions', name: 'Candidate actions', glyph: 'mask', column: 3, row: 3, tone: 'loss', detail: 'The planner proposes commands. The action-conditioned predictor also receives robot state, such as the end effector’s measured pose.' },
  { id: 'actionPredictor', name: 'Action predictor', glyph: 'predict', column: 1, row: 3, detail: 'A separate predictor forecasts future visual features from encoded history and actions.' },
  { id: 'score', name: 'Compare with goal', glyph: 'loss', column: 2, row: 4, tone: 'loss', detail: 'The planner scores each proposed action sequence by comparing its estimated result with the goal features.' },
  { id: 'act', name: 'Act and observe', glyph: 'target', column: 2, row: 5, detail: 'The agent executes the first part of a plan, looks again, and repeats the search from the new state.' },
];

const trainingEdges = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7]];
const controlEdges = [[0, 2], [1, 3], [2, 5], [3, 6], [4, 5], [5, 6], [6, 7]];
const positions = { 1: 19, 2: 50, 3: 81 } as const;
const coordinate = (node: Node) => [positions[node.column as keyof typeof positions], 10 + (node.row - 1) * 20];

function Glyph({ type }: { type: string }) {
  return <span className={'jepa-glyph jepa-glyph-' + type} aria-hidden="true">
    {Array.from({ length: 8 }, (_, index) => <i key={index} />)}
  </span>;
}

export function JepaDiagram() {
  const diagram = useRef<HTMLElement>(null);
  const p = useScrollProgress(diagram, .7);
  const scrollMode = p >= .84 ? 'control' : 'training';
  const [tab, setTab] = useState<'training' | 'control'>();
  const [selected, setSelected] = useState<number>();
  const mode = tab ?? scrollMode;
  const nodes = mode === 'training' ? training : control;
  const edges = mode === 'training' ? trainingEdges : controlEdges;
  const active = selected ?? (mode === 'training'
    ? Math.min(7, Math.floor(p * 9.55))
    : Math.max(0, Math.min(7, Math.floor((p - .84) * 50))));
  const focus = nodes[active];

  return <figure ref={diagram} className="jepa-diagram" aria-label="Interactive JEPA architecture">
    <div className="jepa-tabs button-group" role="group" aria-label="Training or control">
      <button type="button" aria-pressed={mode === 'training'} onClick={() => { setTab('training'); setSelected(0); }}>Pretraining</button>
      <button type="button" aria-pressed={mode === 'control'} onClick={() => { setTab('control'); setSelected(0); }}>Action-conditioned</button>
      {selected !== undefined && <button type="button" onClick={() => { setTab(undefined); setSelected(undefined); }}>Follow scroll</button>}
    </div>
    <div className="jepa-board">
      <svg aria-hidden="true" className="jepa-edges" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <marker id="jepa-arrow" viewBox="0 0 8 8" markerWidth="3" markerHeight="3" refX="7" refY="4" orient="auto-start-reverse">
            <path d="M 0 0 L 7 4 L 0 8 Z" className="jepa-arrow" />
          </marker>
        </defs>
        {edges.map(([from, to]) => {
          const [x1, y1] = coordinate(nodes[from]);
          const [x2, y2] = coordinate(nodes[to]);
          const across = y1 === y2;
          const d = across ? `M ${x1 - 15} ${y1} H ${x2 + 15}` :
            `M ${x1} ${y1 + 8.5} V ${(y1 + y2) / 2} H ${x2} V ${y2 - 8.5}`;
          return <path key={from + '-' + to} d={d} markerEnd="url(#jepa-arrow)"
            className={active === to || active === from ? 'is-active' : ''} />;
        })}
        {mode === 'training' && <path className="teacher-update" d="M 19 54 V 57 H 81 V 54" />}
      </svg>
      {nodes.map((node, index) => {
        const [left, top] = coordinate(node);
        return <button key={node.id} type="button"
          className={'jepa-node ' + (node.tone ? 'jepa-' + node.tone : '')}
          aria-pressed={index === active}
          onClick={() => { setTab(mode); setSelected(index); }}
          style={{ left: left + '%', top: top + '%' }}>
          <Glyph type={node.glyph} />
          <span>{node.name}</span>
        </button>;
      })}
    </div>
    <figcaption className="jepa-detail"><strong>{focus.name}</strong><p>{focus.detail}</p></figcaption>
  </figure>;
}
