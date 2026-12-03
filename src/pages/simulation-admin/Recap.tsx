import { useEffect, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { HIGHER_IS_BETTER, STAT_KEYS, STAT_LABELS, type Stats } from '../../sim/engine';
import { statColor } from '../SimulationAbout';
import { signed, type SessionResult } from './run';

// One stat's name, new value, change and bar.
function StatBody({ k, result, shown }: { k: keyof Stats; result: SessionResult; shown: Stats }) {
  const before = result.before[k];
  const after = result.after[k];
  const delta = after - before;
  const good = delta !== 0 && delta > 0 === HIGHER_IS_BETTER[k];
  return (
    <>
      <dt className='sc-recap__stat-label'>{STAT_LABELS[k]}</dt>
      <dd className='sc-recap__stat-value'>
        <span>{after}</span>
        <span className={`sc-recap__delta ${delta === 0 ? '' : good ? 'sc-recap__delta--good' : 'sc-recap__delta--bad'}`}>
          {delta === 0 ? 'no change' : `${signed(delta)} from ${before}`}
        </span>
      </dd>
      <dd className='sc-recap__track'>
        <div
          className='sc-recap__bar'
          role='meter'
          aria-label={STAT_LABELS[k]}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={after}
          style={{ width: `${shown[k]}%`, background: statColor(shown[k], HIGHER_IS_BETTER[k]) }}
        />
      </dd>
    </>
  );
}

// Post-session recap, made to be shown to the whole room (with a full-screen button for projectors).
export default function Recap({ result, onNewSession }: { result: SessionResult; onNewSession: () => void }) {
  const ref = useRef<HTMLElement>(null);
  // Bars start at the old values and slide to the new ones, like the Unity sliders.
  const [shown, setShown] = useState(result.before);
  useEffect(() => {
    const id = window.setTimeout(() => setShown(result.after), 400);
    return () => window.clearTimeout(id);
  }, [result]);

  const passed = result.ordinances.filter((o) => o.passed).length;

  return (
    <section ref={ref} className='sc-recap' aria-labelledby='sc-recap-title'>
      <div className='sc-recap__top'>
        <div>
          <p className='sc-recap__eyebrow'>Wimbishville City Council</p>
          <h2 id='sc-recap-title' className='sc-recap__title'>
            Session {result.session} Recap
          </h2>
          <p className='sc-recap__sub'>
            {passed} of {result.ordinances.length} ordinance{result.ordinances.length === 1 ? '' : 's'} passed
          </p>
        </div>
        <button
          type='button'
          className='sc-recap__fullscreen'
          onClick={() => ref.current?.requestFullscreen?.().catch(() => {})}
        >
          <Maximize2 size={18} aria-hidden='true' /> Present full screen
        </button>
      </div>

      <h3 className='sc-recap__heading'>Votes</h3>
      <ol className='sc-recap__ords'>
        {result.ordinances.map((o, i) => (
          <li key={i} className='sc-recap__ord'>
            <span className={`sc-recap__badge ${o.passed ? 'sc-recap__badge--pass' : 'sc-recap__badge--fail'}`}>
              {o.passed ? 'Passed' : 'Failed'}
            </span>
            <span className='sc-recap__ord-title'>{o.title}</span>
            <span className='sc-recap__ord-votes'>
              {o.ayes} aye · {o.nays} nay · {o.abstains} abstain
            </span>
          </li>
        ))}
      </ol>

      <h3 className='sc-recap__heading'>City stats</h3>
      <dl className='sc-recap__stats'>
        {STAT_KEYS.map((k) => (
          <div key={k} className='sc-recap__stat'>
            <StatBody k={k} result={result} shown={shown} />
          </div>
        ))}
      </dl>
      <dl className='sc-recap__stat sc-recap__approval'>
        <StatBody k='approval' result={result} shown={shown} />
      </dl>

      <div className='sc-recap__footer'>
        <p>These stats are now on the Simulation page.</p>
        <button type='button' className='sc-recap__new' onClick={onNewSession}>
          Start the next session
        </button>
      </div>
    </section>
  );
}
