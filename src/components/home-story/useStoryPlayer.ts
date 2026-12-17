import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

/*
  Autoplay state machine for the Home story.

  It owns which scene is showing, the per-scene hold timer, and the rules for
  when the story may move:
    • nothing happens until at least half of the section is on screen
      (or it fills half the viewport, for tall phone layouts);
    • it pauses when scrolled away or when the tab is hidden, and resumes where
      it stopped;
    • hovering or focusing inside holds the timer; the pause button holds it
      until the user presses play;
    • prefers-reduced-motion starts the story paused.
*/

export interface StoryPlayer {
  index: number;          // position in SCENES
  loop: number;           // increments each time the story restarts
  entry: number;          // increments whenever a scene group must replay from its start
  playing: boolean;       // the hold timer is counting down
  running: boolean;       // started and on screen: CSS animations and count-ups may run
  userPaused: boolean;
  reducedMotion: boolean;
  setUserPaused: (v: boolean) => void;
  setHold: (source: HoldSource, on: boolean) => void;
  goTo: (index: number) => void;
  next: () => void;
  prev: () => void;
  rootRef: RefObject<HTMLElement>;
}

export type HoldSource = 'hover' | 'focus';

interface PlayerOptions {
  holdMs: number[];                    // hold time per scene
  groupOf: (index: number) => string;  // scenes in one group share mounted content (1a–1c)
}

interface Position {
  index: number;
  loop: number;
  entry: number;
  step: number;   // increments on every move; restarts the hold timer
}

export function useStoryPlayer({ holdMs, groupOf }: PlayerOptions): StoryPlayer {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const onScreen = useMostlyOnScreen(rootRef);
  const [started, setStarted] = useState(false);
  const [userPaused, setUserPaused] = useState(reducedMotion);
  const [hold, setHoldState] = useState({ hover: false, focus: false });
  const [pos, setPos] = useState<Position>({ index: 0, loop: 0, entry: 0, step: 0 });
  const count = holdMs.length;

  useEffect(() => { if (onScreen) setStarted(true); }, [onScreen]);
  useEffect(() => { if (reducedMotion) setUserPaused(true); }, [reducedMotion]);

  // Move by one scene. Moving forward past the last scene starts a new loop.
  const step = useCallback((delta: 1 | -1) => setPos((p) => {
    const wraps = delta === 1 && p.index === count - 1;
    const index = (p.index + delta + count) % count;
    const sameGroup = !wraps && groupOf(index) === groupOf(p.index);
    return {
      index,
      loop: wraps ? p.loop + 1 : p.loop,
      entry: sameGroup ? p.entry : p.entry + 1,
      step: p.step + 1,
    };
  }), [count, groupOf]);

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  // A dot jump always replays the target scene from its start.
  const goTo = useCallback((index: number) => setPos((p) => ({
    index, loop: p.loop, entry: p.entry + 1, step: p.step + 1,
  })), []);

  const setHold = useCallback((source: HoldSource, on: boolean) => {
    setHoldState((h) => (h[source] === on ? h : { ...h, [source]: on }));
  }, []);

  const running = started && onScreen;
  const playing = running && !userPaused && !hold.hover && !hold.focus;
  useHoldTimer(playing, pos.step, holdMs[pos.index], next);

  return {
    index: pos.index, loop: pos.loop, entry: pos.entry,
    playing, running, userPaused, reducedMotion,
    setUserPaused, setHold, goTo, next, prev, rootRef,
  };
}

/*
  Counts down `durationMs` while `active`, then calls onDone. Pausing keeps the
  time left; a new `resetKey` (a scene change) starts the full duration again.
  React runs every effect cleanup before any new effect body, so the reset
  below always happens after the old timer has saved its remaining time.
*/
function useHoldTimer(active: boolean, resetKey: number, durationMs: number, onDone: () => void) {
  const remaining = useRef(durationMs);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => { remaining.current = durationMs; }, [resetKey, durationMs]);

  useEffect(() => {
    if (!active) return undefined;
    const startedAt = performance.now();
    const id = window.setTimeout(() => onDoneRef.current(), remaining.current);
    return () => {
      window.clearTimeout(id);
      remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt));
    };
  }, [active, resetKey]);
}

/** True while the user's OS/browser asks for reduced motion; follows live changes. */
function usePrefersReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setReduced(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);

/*
  True when the page is visible and the element is "mostly on screen": at least
  half of it is visible, or (for a section taller than two screens, as on
  phones) it fills at least half of the viewport. Without the second rule a
  tall section could never reach 50% and the story would never start.
*/
function useMostlyOnScreen(ref: RefObject<HTMLElement>): boolean {
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      const viewport = entry.rootBounds?.height ?? window.innerHeight;
      setInView(entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= viewport * 0.5);
    }, { threshold: THRESHOLDS });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const onChange = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  return inView && pageVisible;
}
