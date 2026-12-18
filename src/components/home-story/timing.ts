import type { CSSProperties } from 'react';

/*
  The story's timeline lives in CSS. Each animated element gets a few custom
  properties (read by HomeStory.css), and this helper builds that style object
  with proper types instead of `any`.
*/
export type StoryStyle = CSSProperties &
  Partial<Record<'--delay' | '--dur' | '--rise' | '--walk-from', string>>;

/** Style for an animated element: start delay, optional duration and rise distance (px). */
export function timing(delayMs: number, durationMs?: number, risePx?: number): StoryStyle {
  const style: StoryStyle = { '--delay': `${delayMs}ms` };
  if (durationMs !== undefined) style['--dur'] = `${durationMs}ms`;
  if (risePx !== undefined) style['--rise'] = `${risePx}px`;
  return style;
}

/** Props every scene body receives from HomeStory. */
export interface SceneBodyProps {
  /** This scene's slot is the one on screen. */
  active: boolean;
  /** The story is moving (started, on screen, not paused): count-ups and crowd changes may run. */
  running: boolean;
  /** Show final states with no count-ups: reduced motion, or the scene was reached while paused. */
  still: boolean;
}
