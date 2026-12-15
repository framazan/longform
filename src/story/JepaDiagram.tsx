import { useRef } from 'react';
import { useScrollProgress } from './scrollProgress';

type Node = { id: string; name: string; glyph: string; detail: string; column: number; row: number; tone?: 'target' | 'loss' };

const training: Node[] = [
  { id: 'clip', name: 'Video clip', glyph: 'clip', column: 2, row: 1, detail: 'The video is divided into small segments. Each segment is converted into features that represent its contents and arrangement.' },
  { id: 'mask', name: 'Visible segments', glyph: 'mask', column: 1, row: 2, detail: 'The context path sees only selected portions of the video. The hidden portions remain marked as missing.' },
  { id: 'full', name: 'Complete video', glyph: 'clip', column: 3, row: 2, tone: 'target', detail: 'The target path sees the complete video, including segments hidden from the context path.' },
  { id: 'context', name: 'Context encoder', glyph: 'encoder', column: 1, row: 3, detail: 'This encoder converts the visible video segments into features.' },
  { id: 'target', name: 'Target encoder', glyph: 'encoder', column: 3, row: 3, tone: 'target', detail: 'This encoder converts the complete video into the reference features used to check the prediction.' },
  { id: 'predictor', name: 'Predictor', glyph: 'predict', column: 1, row: 4, detail: 'Using the visible features, the predictor estimates the features of the hidden segments.' },
  { id: 'targets', name: 'Video features', glyph: 'target', column: 3, row: 4, tone: 'target', detail: 'The target encoder supplies the reference features for the segments the context path could not see.' },
  { id: 'loss', name: 'Compare features', glyph: 'loss', column: 2, row: 5, tone: 'loss', detail: 'Comparing predicted and reference features gives the model a learning signal. Repeating this process helps it learn how scenes change.' },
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
  const mode = p >= .84 ? 'control' : 'training';
  const nodes = mode === 'training' ? training : control;
  const edges = mode === 'training' ? trainingEdges : controlEdges;
  const active = mode === 'training'
    ? Math.min(7, Math.floor((p / .84) * 8))
    : Math.max(0, Math.min(7, Math.floor((p - .84) * 50)));
  const focus = nodes[active];

  return <figure ref={diagram} className="jepa-diagram" aria-label="JEPA architecture">
    <div className="jepa-phase">{mode === 'training' ? 'Pretraining' : 'Action-conditioned'}</div>
    <div className="jepa-board">
      <svg aria-hidden="true" className="jepa-edges" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <marker id="jepa-arrow" viewBox="0 0 10 10" markerWidth="6" markerHeight="6" refX="9" refY="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 Z" className="jepa-arrow" />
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
        return <div key={node.id}
          className={`jepa-node${node.tone ? ' jepa-' + node.tone : ''}${index === active ? ' is-active' : ''}`}
          aria-current={index === active ? 'step' : undefined}
          style={{ left: left + '%', top: top + '%' }}>
          <Glyph type={node.glyph} />
          <span>{node.name}</span>
        </div>;
      })}
    </div>
    <figcaption className="jepa-detail"><strong>{focus.name}</strong><p>{focus.detail}</p></figcaption>
  </figure>;
}
