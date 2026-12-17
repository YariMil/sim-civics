import { GAP_CHART, type Scene } from '../../data/homeStory';
import Footnotes from './Footnotes';
import StatRows from './StatRows';
import { timing, type SceneBodyProps } from './timing';
import './GapChartScene.css';

/*
  Scene 1d: who is missing. Paired bars (likely voters vs. all adults in
  California), three stats and a caption.

  The bars are divs, not SVG, so the labels stay a readable size on phones
  while the bars shrink. Widths are a share of the 55-point track, so at 1440px
  one point is exactly 7px as in Figma. The chart itself is aria-hidden; a
  visually hidden list says the same thing in words.
*/

interface GapChartSceneProps extends SceneBodyProps {
  scene: Scene;
}

const TRACK_POINTS = 55;
const pct = (points: number) => `${(points / TRACK_POINTS) * 100}%`;

export default function GapChartScene({ scene, active, running, reduced }: GapChartSceneProps) {
  return (
    <div className="sc-gap">
      <div className="sc-gap__chart">
        <p className="sc-gap__heading sc-story-a sc-story-a--fade" style={timing(300, 400)}>{GAP_CHART.heading}</p>
        <div className="sc-gap__rows" aria-hidden="true">
          {GAP_CHART.rows.map((row, i) => <GapRow key={row.label} {...row} index={i} />)}
        </div>
        <GapLegend />
        <ul className="sc-story__sr-only">
          {GAP_CHART.rows.map((row) => (
            <li key={row.label}>{`${row.label}: ${row.voters}% of likely voters, ${row.adults}% of adults`}</li>
          ))}
        </ul>
      </div>
      <div className="sc-gap__side">
        <StatRows
          stats={scene.stats}
          delays={scene.stats.map((_, j) => 900 + 220 * j)}
          className="sc-story__stats--chart"
          run={active && running}
          skip={reduced || !active}
        />
        {scene.caption && (
          <div className="sc-story-a sc-story-a--fade" style={timing(2200, 500)}>
            <hr className="sc-story__divider" />
            <p className="sc-story__caption">{scene.caption}</p>
          </div>
        )}
      </div>
      <Footnotes notes={scene.footnotes} delays={[300]} />
    </div>
  );
}

interface GapRowProps {
  label: string;
  adults: number;
  voters: number;
  index: number;
}

/*
  One bar row, drawn in order: dashed outline for the adult share, white bar
  for the smaller share, coral bar for any extra when likely voters exceed
  adults, then the "V% vs. A%" text.
*/
function GapRow({ label, adults, voters, index }: GapRowProps) {
  const start = 400 + 140 * index;
  const barEnd = start + 150 + 700;
  const extra = voters > adults;
  return (
    <div className="sc-gap__row">
      <span className="sc-gap__label">{label}</span>
      <div className="sc-gap__track">
        <span className="sc-gap__outline sc-story-a sc-story-a--fade" style={{ ...timing(start, 250), width: pct(adults) }} />
        <span className="sc-gap__bar sc-story-a sc-story-a--grow" style={{ ...timing(start + 150, 700), width: pct(Math.min(adults, voters)) }} />
        {extra && (
          <span className="sc-gap__extra sc-story-a sc-story-a--grow" style={{ ...timing(barEnd, 400), left: pct(adults), width: pct(voters - adults) }} />
        )}
        <span className="sc-gap__value sc-story-a sc-story-a--fade" style={{ ...timing(extra ? barEnd + 400 : barEnd, 300), left: `calc(${pct(Math.max(adults, voters))} + 12px)` }}>
          {`${voters}% vs. ${adults}%`}
        </span>
      </div>
    </div>
  );
}

/** Legend: dashed = all adults, white = likely voters, coral = over-represented. */
function GapLegend() {
  const [adults, voters, over] = GAP_CHART.legend;
  return (
    <ul className="sc-gap__legend sc-story-a sc-story-a--fade" style={timing(1500, 400)}>
      <li className="sc-gap__legend-item sc-gap__legend-item--wide"><span className="sc-gap__swatch sc-gap__swatch--outline" aria-hidden="true" />{adults}</li>
      <li className="sc-gap__legend-item"><span className="sc-gap__swatch sc-gap__swatch--bar" aria-hidden="true" />{voters}</li>
      <li className="sc-gap__legend-item"><span className="sc-gap__swatch sc-gap__swatch--extra" aria-hidden="true" />{over}</li>
    </ul>
  );
}
