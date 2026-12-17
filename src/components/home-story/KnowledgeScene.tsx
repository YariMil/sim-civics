import { KNOWLEDGE_GRIDS, type Scene } from '../../data/homeStory';
import AnimatedNumber from './AnimatedNumber';
import Footnotes from './Footnotes';
import StatRows from './StatRows';
import { timing, type SceneBodyProps } from './timing';
import './KnowledgeScene.css';

/*
  Scene 2: the knowledge gap. Two 50-dot grids (74% say they could explain how
  government works vs. 42% who pass a basic civics test), "vs.", a legend and
  a three-stat strip. The dots are hidden from assistive tech: the percentage
  and label already say it.
*/

interface KnowledgeSceneProps extends SceneBodyProps {
  scene: Scene;
}

export default function KnowledgeScene({ scene, active, running, reduced }: KnowledgeSceneProps) {
  const run = active && running;
  const skip = reduced || !active;
  const { left, right, total, legend } = KNOWLEDGE_GRIDS;
  return (
    <div className="sc-know">
      <div className="sc-know__grids">
        <DotGrid {...left} total={total} variant="a" countDelay={300} dotsDelay={500} run={run} skip={skip} />
        <p className="sc-know__vs sc-story-a sc-story-a--fade" style={timing(1300, 300)}>vs.</p>
        <DotGrid {...right} total={total} variant="b" countDelay={1500} dotsDelay={1700} run={run} skip={skip} />
      </div>
      <StatRows
        stats={scene.stats}
        delays={scene.stats.map((_, i) => 3000 + 200 * i)}
        className="sc-story__stats--strip"
        run={run}
        skip={skip}
      />
      <ul className="sc-know__legend sc-story-a sc-story-a--fade" style={timing(2600, 400)}>
        <li><span className="sc-know__key sc-know__key--filled" aria-hidden="true" />{legend[0]}</li>
        <li><span className="sc-know__key sc-know__key--rest" aria-hidden="true" />{legend[1]}</li>
      </ul>
      <Footnotes notes={scene.footnotes} delays={[3400]} />
    </div>
  );
}

interface DotGridProps {
  pct: number;
  filled: number;
  total: number;
  label: string;
  variant: 'a' | 'b';   // a = blue (left), b = coral (right)
  countDelay: number;
  dotsDelay: number;
  run: boolean;
  skip: boolean;
}

const COLS = 10;
const DOT = 22;
const GAP = 6;

/** Percentage, label, and a 10 × 5 grid of dots that pop in row by row. */
function DotGrid({ pct, filled, total, label, variant, countDelay, dotsDelay, run, skip }: DotGridProps) {
  const rows = Math.ceil(total / COLS);
  const width = COLS * DOT + (COLS - 1) * GAP;
  const height = rows * DOT + (rows - 1) * GAP;
  return (
    <div className={`sc-know__grid sc-know__grid--${variant}`}>
      <p className="sc-know__pct sc-story-a sc-story-a--fade" style={timing(countDelay, 300)}>
        <AnimatedNumber value={`${pct}%`} delayMs={countDelay} run={run} skip={skip} />
      </p>
      <p className="sc-know__label sc-story-a sc-story-a--fade" style={timing(countDelay, 300)}>{label}</p>
      <svg className="sc-know__dots" viewBox={`-1 -1 ${width + 2} ${height + 2}`} aria-hidden="true" focusable="false">
        {Array.from({ length: total }, (_, n) => (
          <circle
            key={n}
            className={`sc-know__dot${n < filled ? ' is-filled' : ''} sc-story-a sc-story-a--pop`}
            style={timing(dotsDelay + 14 * n, 250)}
            cx={(n % COLS) * (DOT + GAP) + DOT / 2}
            cy={Math.floor(n / COLS) * (DOT + GAP) + DOT / 2}
            r={n < filled ? DOT / 2 : DOT / 2 - 0.75}
          />
        ))}
      </svg>
    </div>
  );
}
