import { STUDY, type Scene } from '../../data/homeStory';
import AnimatedNumber from './AnimatedNumber';
import Footnotes from './Footnotes';
import StatRows from './StatRows';
import { timing, type SceneBodyProps } from './timing';
import './StudyScene.css';

/*
  Scene 4: why Sim-Civics. The 10-week classroom study is the hero (+24 pts),
  then Sim-Civics parallels, what the study found, the fine print (its caveats,
  kept at full size on purpose) and other evidence.

  The Figma frame's dashed "[Placeholder: Sim-Civics pilot results…]" box is a
  note to the team and is deliberately not rendered.
*/

interface StudySceneProps extends SceneBodyProps {
  scene: Scene;
}

export default function StudyScene({ scene, active, running, reduced }: StudySceneProps) {
  const run = active && running;
  const skip = reduced || !active;
  return (
    <div className="sc-study">
      <div className="sc-study__left">
        <HeroCard run={run} skip={skip} />
        <p className="sc-study__label sc-study__label--parallels sc-story-a sc-story-a--up" style={timing(1800, 500, 10)}>
          {STUDY.parallelsLabel}
        </p>
        <ul className="sc-study__chips">
          {STUDY.parallels.map((chip, c) => (
            <li key={chip.tag} className="sc-study__chip sc-story-a sc-story-a--up" style={timing(1920 + 120 * c, 500, 10)}>
              <span className="sc-study__chip-tag">{chip.tag}</span>
              <span className="sc-study__chip-name">{chip.name}</span>
              <span className="sc-study__chip-text">{chip.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="sc-study__right">
        <p className="sc-study__label sc-story-a sc-story-a--up" style={timing(1000, 500, 10)}>{STUDY.foundLabel}</p>
        <StatRows stats={[STUDY.found]} delays={[1000]} className="sc-story__stats--finding" run={run} skip={skip} />
        <p className="sc-study__fine sc-story-a sc-story-a--fade" style={timing(1500, 500)}>
          <strong>{STUDY.finePrintLead}</strong>{STUDY.finePrint}
        </p>
        <p className="sc-study__label sc-study__label--other sc-story-a sc-story-a--fade" style={timing(2000, 400)}>{STUDY.otherLabel}</p>
        <StatRows
          stats={STUDY.other}
          delays={STUDY.other.map((_, m) => 2100 + 150 * m)}
          className="sc-story__stats--minis"
          run={run}
          skip={skip}
        />
      </div>

      <Footnotes notes={scene.footnotes} delays={[400]} />
    </div>
  );
}

/** Blue hero card: label, "+24 pts" count-up, description and ten week squares. */
function HeroCard({ run, skip }: { run: boolean; skip: boolean }) {
  return (
    <div className="sc-study__hero sc-story-a sc-story-a--up" style={timing(300, 600, 24)}>
      <p className="sc-study__hero-label">{STUDY.heroLabel}</p>
      <p className="sc-study__hero-value">
        <AnimatedNumber value={STUDY.heroValue} delayMs={400} durationMs={1400} run={run} skip={skip} />
      </p>
      <p className="sc-study__hero-text sc-story-a sc-story-a--fade" style={timing(600, 500)}>{STUDY.heroText}</p>
      <div className="sc-study__weeks">
        <span className="sc-study__squares" aria-hidden="true">
          {Array.from({ length: STUDY.weeks }, (_, w) => (
            <span key={w} className="sc-study__square sc-story-a sc-story-a--week" style={timing(800 + 140 * w, 200)} />
          ))}
        </span>
        <span className="sc-study__weeks-label">{STUDY.weeksLabel}</span>
      </div>
    </div>
  );
}
