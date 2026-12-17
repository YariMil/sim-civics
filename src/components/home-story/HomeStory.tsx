import { useEffect, useRef, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import { SCENES, type Scene, type SceneId, type Theme } from '../../data/homeStory';
import CrowdScene from './CrowdScene';
import GapChartScene from './GapChartScene';
import KnowledgeScene from './KnowledgeScene';
import SceneChrome from './SceneChrome';
import StudyScene from './StudyScene';
import type { SceneBodyProps } from './timing';
import { useStoryPlayer } from './useStoryPlayer';
import '../../styles/sim-civics-tokens.css';
import './HomeStory.css';

/*
  Animated Home story: a looping, four-part, seven-scene section at the bottom
  of the Home page (problem → solution). See the build brief for the full spec.

  Layout: every scene "slot" sits in the same CSS grid cell, so the section is
  as tall as its tallest scene and never jumps when scenes change. Inactive
  slots are hidden (visibility + inert) and fade out over 350ms.

  1a, 1b and 1c share one slot (and one mounted CrowdScene), so the crowd
  changes in place. A slot's content is re-keyed each time it is entered, so
  its CSS entrance animations replay from the scene's t = 0.

  Timing: the per-scene timeline lives in CSS (keyframes with --delay); only
  the hold timer (useStoryPlayer) and the count-ups use JavaScript.
*/

type SlotId = 'crowd' | '1d' | '2' | '3' | '4';

const slotOf = (id: SceneId): SlotId => (id === '1a' || id === '1b' || id === '1c' ? 'crowd' : id);
const groupOfIndex = (index: number): string => slotOf(SCENES[index].id);
const HOLD_MS = SCENES.map((s) => s.holdMs);
const ALL_TITLES = Array.from(new Set(SCENES.map((s) => s.title)));
const PART_STARTS = [1, 2, 3, 4].map((part) => SCENES.findIndex((s) => s.part === part));

// Each slot, and the scene it shows before it has been entered. For the crowd
// slot that is 1c, its fullest state, so the reserved height fits all three.
const SLOTS: { id: SlotId; idleIndex: number }[] = (['crowd', '1d', '2', '3', '4'] as SlotId[]).map((id) => ({
  id,
  idleIndex: id === 'crowd' ? SCENES.findIndex((s) => s.id === '1c') : SCENES.findIndex((s) => s.id === id),
}));

export default function HomeStory() {
  const player = useStoryPlayer({ holdMs: HOLD_MS, groupOf: groupOfIndex });
  const scene = SCENES[player.index];
  const slots = useSlotMemory(slotOf(scene.id), player.index, `${player.loop}-${player.entry}`);
  const handlers = useStageHandlers(player);

  return (
    <section
      ref={player.rootRef}
      className="sc-story"
      role="region"
      aria-roledescription="carousel"
      aria-label="Why local participation matters, an animated story"
      data-scene={scene.id}
      data-theme={scene.theme}
      data-running={player.running || player.reducedMotion ? 'true' : 'false'}
      {...handlers}
    >
      <div className="sc-story__inner">
        <SceneChrome
          scene={scene}
          loop={player.loop}
          allTitles={ALL_TITLES}
          partStarts={PART_STARTS}
          userPaused={player.userPaused}
          onTogglePause={() => player.setUserPaused(!player.userPaused)}
          onPrev={player.prev}
          onNext={player.next}
          onGoTo={player.goTo}
        />
        <div className="sc-story__slots" aria-live={player.playing ? 'off' : 'polite'}>
          {SLOTS.map(({ id }) => {
            const memory = slots[id];
            const slotScene = SCENES[memory.index];
            const active = slotOf(scene.id) === id;
            return (
              <SceneSlot key={id} active={active} theme={slotScene.theme} label={`${memory.index + 1} of ${SCENES.length}`}>
                <SceneBody
                  key={memory.key}
                  scene={slotScene}
                  active={active}
                  running={player.running}
                  reduced={player.reducedMotion}
                />
              </SceneSlot>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface SlotMemory {
  index: number;   // scene the slot shows (kept after it goes inactive, so it fades out unchanged)
  key: string;     // React key for its content; changes each time the slot is entered
}

/*
  Remembers, per slot, which scene it last showed and the key it was last
  entered with. Writing the active slot's entry during render is idempotent
  (same values every time), so it is safe under StrictMode double renders.
*/
function useSlotMemory(activeSlot: SlotId, index: number, entryKey: string): Record<SlotId, SlotMemory> {
  const memory = useRef<Record<SlotId, SlotMemory> | null>(null);
  if (memory.current === null) {
    memory.current = Object.fromEntries(SLOTS.map((s) => [s.id, { index: s.idleIndex, key: 'idle' }])) as Record<SlotId, SlotMemory>;
  }
  memory.current[activeSlot] = { index, key: entryKey };
  return memory.current;
}

/*
  Keyboard and pointer behaviour for the whole section: Left/Right arrows step
  scenes while focus is inside; hovering or focusing inside holds the timer.
*/
function useStageHandlers(player: ReturnType<typeof useStoryPlayer>) {
  const { prev, next, setHold } = player;
  return {
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    },
    onFocus: () => setHold('focus', true),
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold('focus', false);
    },
    onMouseEnter: () => setHold('hover', true),
    onMouseLeave: () => setHold('hover', false),
  };
}

interface SceneSlotProps {
  active: boolean;
  theme: Theme;
  label: string;
  children: ReactNode;
}

/** One stacked grid cell. Inactive slots are hidden and `inert` (not focusable or clickable). */
function SceneSlot({ active, theme, label, children }: SceneSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  // React 18 has no typed `inert` prop, so set the DOM property directly.
  useEffect(() => { if (ref.current) ref.current.inert = !active; }, [active]);
  return (
    <div
      ref={ref}
      className={`sc-story__slot${active ? ' is-active' : ''}`}
      data-theme={theme}
      role="group"
      aria-roledescription="slide"
      aria-label={label}
    >
      {children}
    </div>
  );
}

/** Picks the scene component for a scene. */
function SceneBody({ scene, ...props }: SceneBodyProps & { scene: Scene }) {
  switch (scene.id) {
    case '1d': return <GapChartScene scene={scene} {...props} />;
    case '2': return <KnowledgeScene scene={scene} {...props} />;
    case '4': return <StudyScene scene={scene} {...props} />;
    default: return <CrowdScene scene={scene} {...props} />;
  }
}
