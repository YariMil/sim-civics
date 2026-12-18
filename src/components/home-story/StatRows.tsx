import type { Stat } from '../../data/homeStory';
import AnimatedNumber from './AnimatedNumber';
import { timing } from './timing';

/*
  A column of stat rows: big number cell + description. Used by every scene.
  Layout (cell widths, sizes, gaps) comes from the `className` modifier in
  HomeStory.css. Rows are keyed by stat id, so a row shared by 1a → 1b → 1c
  stays mounted: it dims in place and never counts up twice.

  The outer element carries the dim (a transition), the inner one the entrance
  (a keyframe). They are split because a finished keyframe would otherwise
  hold opacity at 1 and override the 0.6 dim.
*/

interface StatRowsProps {
  stats: Stat[];
  delays: number[];        // entrance delay per row index (ms from scene start)
  className: string;
  run: boolean;
  skip: boolean;
}

export default function StatRows({ stats, delays, className, run, skip }: StatRowsProps) {
  return (
    <ul className={`sc-story__stats ${className}`}>
      {stats.map((stat, i) => {
        const delay = delays[i] ?? delays[delays.length - 1] ?? 0;
        return (
          <li key={stat.id} className={`sc-story__stat${stat.dimmed ? ' is-dimmed' : ''}`}>
            <div className="sc-story__stat-in sc-story-a sc-story-a--up" style={timing(delay, 500, 10)}>
              <p className="sc-story__stat-num">
                <StatValue stat={stat} delay={delay} run={run} skip={skip} />
              </p>
              <p className="sc-story__stat-desc">{stat.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

interface StatValueProps {
  stat: Stat;
  delay: number;
  run: boolean;
  skip: boolean;
}

/** The number cell: counts up, or shows arrows one by one, or shows fixed text. */
function StatValue({ stat, delay, run, skip }: StatValueProps) {
  if (/^↑+$/.test(stat.value)) return <StaggeredArrows value={stat.value} delay={delay} />;
  if (stat.count === false) return <>{stat.value}</>;
  return <AnimatedNumber value={stat.value} delayMs={delay} run={run} skip={skip} />;
}

/** "↑↑↑": each arrow fades up 120ms after the previous one. */
function StaggeredArrows({ value, delay }: { value: string; delay: number }) {
  return (
    <>
      <span aria-hidden="true">
        {Array.from(value).map((arrow, i) => (
          <span key={i} className="sc-story__arrow sc-story-a sc-story-a--up" style={timing(delay + 120 * i, 400, 8)}>
            {arrow}
          </span>
        ))}
      </span>
      <span className="sc-story__sr-only">{value}</span>
    </>
  );
}
