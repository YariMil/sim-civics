import { useState } from 'react';
import { MISSING_BY_SCENE, type Scene } from '../../data/homeStory';
import CrowdArt from './CrowdArt';
import Footnotes from './Footnotes';
import StatRows from './StatRows';
import { timing, type SceneBodyProps } from './timing';

/*
  Scenes 1a, 1b, 1c (participation) and 3 (the solution). For 1a → 1c this
  component stays mounted and only `scene` changes, so the crowd turns into
  outlines in place and shared stat rows dim instead of replaying. Scene 3 is
  its own instance: the crowd appears with 17 outlines and fills back in.
*/

interface CrowdSceneProps extends SceneBodyProps {
  scene: Scene;
}

// Row k of 1a–1c mounts at the start of scene k, so its delay is fixed per row.
const PART1_ROW_DELAYS = [2800, 400, 400];
const SOLUTION_ROW_DELAYS = [1200, 1500, 1800];

export default function CrowdScene({ scene, active, running, reduced }: CrowdSceneProps) {
  const isSolution = scene.id === '3';
  const [mountedAt] = useState(scene.id);   // the scene this instance first showed
  const target = isSolution ? 0 : MISSING_BY_SCENE[scene.id] ?? 0;
  const initial = isSolution ? MISSING_BY_SCENE['3'] ?? 0 : mountedAt === '1a' ? 0 : target;
  const run = active && running;
  const skip = reduced || !active;

  return (
    <div className={`sc-story__crowd${isSolution ? ' sc-story__crowd--solution' : ''}`}>
      <div className="sc-story__art">
        <CrowdArt
          missing={target}
          initialMissing={initial}
          walkIn={!isSolution && mountedAt === '1a'}
          appearDelayMs={isSolution ? 200 : undefined}
          run={run}
          reduced={reduced}
        />
      </div>
      <div className="sc-story__side">
        <StatRows
          stats={scene.stats}
          delays={isSolution ? SOLUTION_ROW_DELAYS : PART1_ROW_DELAYS}
          className={isSolution ? 'sc-story__stats--solution' : 'sc-story__stats--crowd'}
          run={run}
          skip={skip}
        />
        {scene.caption && (
          <div className="sc-story-a sc-story-a--fade" style={timing(2400, 500)}>
            <hr className="sc-story__divider" />
            <p className="sc-story__caption">{scene.caption}</p>
          </div>
        )}
      </div>
      <Footnotes notes={scene.footnotes} delays={isSolution ? [300] : PART1_ROW_DELAYS} />
    </div>
  );
}
