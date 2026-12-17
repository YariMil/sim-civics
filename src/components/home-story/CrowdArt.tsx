import { useEffect, useState } from 'react';
import { GHOST_ORDER } from '../../data/homeStory';
import CapitolArt from './CapitolArt';
import { timing, type StoryStyle } from './timing';
import './CrowdArt.css';

/*
  One SVG (viewBox 605 × 420): capitol, walkway and 20 people. Decorative, so
  aria-hidden; the stats beside it carry the meaning.

  A person is a dotted outline when its rank (position in GHOST_ORDER) is below
  `missing`. Each person draws both a solid shape and a dashed outline and
  cross-fades their opacity, because fill and stroke dashes do not animate
  well on one shape.
*/

interface CrowdRow {
  count: number;
  scale: number;
  y: number;
  x0: number;
  dx: number;
  walkFrom: number;   // walk-in start offset, SVG units below the final spot
}

const ROWS: CrowdRow[] = [
  { count: 6, scale: 0.6, y: 268, x0: 108.4, dx: 76, walkFrom: 60 },   // back, index 0–5
  { count: 7, scale: 0.8, y: 306, x0: 76.2, dx: 66, walkFrom: 90 },    // middle, index 6–12
  { count: 7, scale: 1.0, y: 355, x0: 72, dx: 78, walkFrom: 140 },     // front, index 13–19
];

interface PersonSpot {
  x: number;
  y: number;
  scale: number;
  walkFrom: number;
  rank: number;
}

/** Every person's spot in array order (back row first), with its GHOST_ORDER rank. */
const PEOPLE: PersonSpot[] = ROWS.flatMap((row) =>
  Array.from({ length: row.count }, (_, i) => ({ x: row.x0 + row.dx * i, y: row.y, scale: row.scale, walkFrom: row.walkFrom })),
).map((spot, index) => ({ ...spot, rank: GHOST_ORDER.indexOf(index) }));

interface CrowdArtProps {
  missing: number;          // outlines to show once the scene has played
  initialMissing: number;   // outlines on first paint
  walkIn: boolean;          // scene 1a: people walk up from below
  appearDelayMs?: number;   // scene 3: crowd fades in place at this time
  run: boolean;             // scene is on screen; outline changes may start
  reduced: boolean;
}

export default function CrowdArt({ missing, initialMissing, walkIn, appearDelayMs, run, reduced }: CrowdArtProps) {
  const change = useMissingChange(missing, reduced ? missing : initialMissing, run);
  const crowdClass = appearDelayMs === undefined ? 'sc-crowd__people' : 'sc-crowd__people sc-story-a sc-story-a--fade';

  return (
    <svg className="sc-crowd" viewBox="0 0 605 420" aria-hidden="true" focusable="false">
      <g className="sc-story-a sc-story-a--up" style={timing(150, 600, 12)}>
        <path d="M235 0H325L560 165H0L235 0Z" transform="translate(25 255)" fill="currentColor" fillOpacity="0.12" />
        <g transform="translate(67 0)"><CapitolArt /></g>
      </g>
      <g className={crowdClass} style={appearDelayMs === undefined ? undefined : timing(appearDelayMs, 500)}>
        {PEOPLE.map((spot, index) => (
          <Person key={index} spot={spot} index={index} walkIn={walkIn} out={spot.rank < change.to} delayMs={outlineDelay(spot.rank, change.from, change.to)} />
        ))}
      </g>
    </svg>
  );
}

interface MissingChange {
  from: number;
  to: number;
}

/*
  Tracks the last change in the number of outlines so each person knows its
  turn-over delay. The first change waits for `run` and two animation frames,
  so the starting state paints before the transition begins.
*/
function useMissingChange(missing: number, initial: number, run: boolean): MissingChange {
  const [change, setChange] = useState<MissingChange>({ from: initial, to: initial });

  useEffect(() => {
    if (!run || change.to === missing) return undefined;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setChange((c) => ({ from: c.to, to: missing })));
    });
    return () => { cancelAnimationFrame(outer); cancelAnimationFrame(inner); };
  }, [run, missing, change.to]);

  return change;
}

/*
  Turn-over delay (ms) for the person at `rank` when outlines go from → to.
  Growing (1a/1b/1c): 1a starts at 2800ms, later scenes at 200ms, then 90ms per
  person. Shrinking (scene 3 fill-in): last-outlined person first, from 900ms.
*/
function outlineDelay(rank: number, from: number, to: number): number {
  if (to > from && rank >= from && rank < to) return (from === 0 ? 2800 : 200) + 90 * (rank - from);
  if (to < from && rank >= to && rank < from) return 900 + 90 * (from - 1 - rank);
  return 0;
}

interface PersonProps {
  spot: PersonSpot;
  index: number;
  walkIn: boolean;
  out: boolean;
  delayMs: number;
}

/** One person: positioned group → walking group → solid and outline shapes. */
function Person({ spot, index, walkIn, out, delayMs }: PersonProps) {
  const walkStyle: StoryStyle | undefined = walkIn
    ? { ...timing(400 + 60 * index, 1100), '--walk-from': `${spot.walkFrom}px` }
    : undefined;
  return (
    <g transform={`translate(${spot.x} ${spot.y}) scale(${spot.scale})`}>
      <g className={walkIn ? 'sc-crowd__walker' : undefined} style={walkStyle}>
        <g className={`sc-crowd__person${out ? ' is-out' : ''}`} style={timing(delayMs)}>
          <g className="sc-crowd__solid"><PersonShape /></g>
          <g className="sc-crowd__outline"><PersonShape /></g>
        </g>
      </g>
    </g>
  );
}

function PersonShape() {
  return (
    <>
      <circle cx="11" cy="8" r="8" />
      <path d="M0 30A11 11 0 0 1 11 19A11 11 0 0 1 22 30V46A3 3 0 0 1 19 49H3A3 3 0 0 1 0 46Z" />
    </>
  );
}
