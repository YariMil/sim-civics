import { useEffect, useRef, useState } from 'react';

/*
  Count-up number with an accessible final value.

  Every number in `value` (regex \d+(\.\d+)?) counts from 0 to its final value
  with the same number of decimals; everything else (%, +, →, vs, pts, ≤) stays
  fixed. The counting digits are aria-hidden and the final text sits in a
  visually hidden span, so a screen reader hears "56%" once, never 1, 2, 3….
*/

interface AnimatedNumberProps {
  value: string;
  delayMs: number;
  durationMs?: number;
  run: boolean;    // count only while the scene is active and on screen
  skip: boolean;   // show the final value right away (reduced motion, count: false, inactive)
}

const NUMBER = /(\d+(?:\.\d+)?)/;

export default function AnimatedNumber({ value, delayMs, durationMs = 1200, run, skip }: AnimatedNumberProps) {
  const progress = useCountUpProgress(run, skip, delayMs, durationMs);
  return (
    <>
      <span aria-hidden="true">{progress >= 1 ? value : formatAt(value, progress)}</span>
      <span className="sc-story__sr-only">{value}</span>
    </>
  );
}

/** Rewrites each number in `value` at eased progress p (0–1), keeping its decimals. */
function formatAt(value: string, p: number): string {
  return value
    .split(NUMBER)
    .map((part, i) => {
      if (i % 2 === 0) return part;   // split() puts captured numbers at odd indexes
      const decimals = part.split('.')[1]?.length ?? 0;
      return (Number(part) * p).toFixed(decimals);
    })
    .join('');
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/*
  Eased progress of one count-up. Time only accumulates while `run` is true, so
  scrolling away mid-count pauses it and coming back resumes it. One
  requestAnimationFrame loop per number, cancelled on pause and unmount.
*/
function useCountUpProgress(run: boolean, skip: boolean, delayMs: number, durationMs: number): number {
  const [progress, setProgress] = useState(skip ? 1 : 0);
  const elapsed = useRef(0);

  useEffect(() => {
    if (skip) { setProgress(1); return undefined; }
    if (!run || elapsed.current >= delayMs + durationMs) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      const t = Math.min(1, Math.max(0, (elapsed.current - delayMs) / durationMs));
      setProgress(easeOutCubic(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, skip, delayMs, durationMs]);

  return progress;
}
