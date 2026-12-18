import { useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Scene } from '../../data/homeStory';
import { timing } from './timing';

/*
  The parts of the story that stay on screen across scenes: pill, title, rule
  and the labelled control bar (parts, Previous, Pause/Play, Next).
*/

const PART_NAMES = ['Participation', 'Knowledge', 'Knowledge builds participation', 'Why Sim-Civics'];

interface SceneChromeProps {
  scene: Scene;
  loop: number;
  allTitles: string[];
  partStarts: number[];   // scene index each part button jumps to
  userPaused: boolean;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onGoTo: (index: number) => void;
}

export default function SceneChrome(props: SceneChromeProps) {
  const { scene, loop, allTitles } = props;
  return (
    <div className="sc-story__chrome">
      <p className="sc-story__pill sc-story-a sc-story-a--up" style={timing(0, 400, 8)}>
        <CrossFadeText text={scene.pill} />
      </p>
      <h2 className="sc-story__title">
        <CrossFadeText text={scene.title} sizers={allTitles} delayMs={80} />
      </h2>
      {/* Keyed by loop so the rule draws in again when the story restarts */}
      <span key={loop} className="sc-story__rule sc-story-a sc-story-a--up" style={timing(160, 400, 8)} aria-hidden="true" />
      <StoryControls {...props} />
    </div>
  );
}

/*
  Labelled control bar under the rule: the four parts on the left (the active
  one is filled, so it doubles as the progress indicator) and Previous /
  Pause-Play / Next on the right. Visible text labels make the controls
  obvious; each aria-label starts with that visible text.
*/
function StoryControls({ scene, partStarts, userPaused, onTogglePause, onPrev, onNext, onGoTo }: SceneChromeProps) {
  return (
    <div className="sc-story__bar">
      <div className="sc-story__parts" role="group" aria-label="Story parts">
        {partStarts.map((start, i) => (
          <button
            key={start}
            type="button"
            className="sc-story__ctl sc-story__part"
            onClick={() => onGoTo(start)}
            aria-label={`${PART_NAMES[i]}: go to part ${i + 1}`}
            aria-current={scene.part === i + 1 ? 'step' : undefined}
          >
            <span className="sc-story__part-num" aria-hidden="true">{i + 1}</span>
            {PART_NAMES[i]}
          </button>
        ))}
      </div>
      <div className="sc-story__nav">
        <button type="button" className="sc-story__ctl" onClick={onPrev} aria-label="Previous scene">
          <ChevronLeft size={18} aria-hidden="true" />Previous
        </button>
        <button type="button" className="sc-story__ctl" onClick={onTogglePause} aria-label={userPaused ? 'Play story' : 'Pause story'}>
          {userPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          {userPaused ? 'Play' : 'Pause'}
        </button>
        <button type="button" className="sc-story__ctl sc-story__ctl--primary" onClick={onNext} aria-label="Next scene">
          Next<ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface CrossFadeTextProps {
  text: string;
  sizers?: string[];   // every text this slot can show, laid out invisibly to fix its height
  delayMs?: number;
}

/*
  Cross-fades between texts: when `text` changes, the old text fades out on top
  while the new one fades in. Identical text (1a → 1b → 1c) keeps the same key,
  so it is not re-animated. Invisible sizers stop the title from changing
  height between scenes in the one-column layout.
*/
function CrossFadeText({ text, sizers = [], delayMs = 0 }: CrossFadeTextProps) {
  const [current, setCurrent] = useState(text);
  const [previous, setPrevious] = useState<string | null>(null);
  if (text !== current) {   // derived state: update during render, React re-renders at once
    setPrevious(current);
    setCurrent(text);
  }
  return (
    <span className="sc-story__xfade">
      {sizers.map((s) => <span key={`size-${s}`} className="sc-story__xfade-sizer" aria-hidden="true">{s}</span>)}
      {previous !== null && (
        <span key={`out-${previous}`} className="sc-story__xfade-out" aria-hidden="true" onAnimationEnd={() => setPrevious(null)}>
          {previous}
        </span>
      )}
      <span key={current} className="sc-story-a sc-story-a--up" style={timing(delayMs, 400, 8)}>{current}</span>
    </span>
  );
}
