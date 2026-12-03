import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import EffectChips from './EffectChips';
import OrdinanceForm from './OrdinanceForm';
import Recap from './Recap';
import Voting from './Voting';
import { loadRun, newRun, saveRun, tally, voteDone, type Ordinance, type Run } from './run';
import './SimulationRunner.css';

// Runs one meeting: build the agenda, vote on each ordinance, then show the recap and update the stats.
export default function SimulationRunner({ onLogOut }: { onLogOut: () => void }) {
  const [run, setRun] = useState<Run>(loadRun);
  const [editing, setEditing] = useState<Ordinance | 'new' | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => saveRun(run), [run]);

  const update = (patch: Partial<Run>) => setRun((r) => ({ ...r, ...patch }));
  const patchOrdinance = (id: string, patch: Partial<Ordinance>) =>
    setRun((r) => ({ ...r, ordinances: r.ordinances.map((o) => (o.id === id ? { ...o, ...patch } : o)) }));

  function saveOrdinance(o: Ordinance) {
    setRun((r) => {
      const exists = r.ordinances.some((x) => x.id === o.id);
      return { ...r, ordinances: exists ? r.ordinances.map((x) => (x.id === o.id ? o : x)) : [...r.ordinances, o] };
    });
    setEditing(null);
  }

  function move(i: number, by: number) {
    setRun((r) => {
      const list = [...r.ordinances];
      [list[i], list[i + by]] = [list[i + by], list[i]];
      return { ...r, ordinances: list };
    });
  }

  function remove(o: Ordinance) {
    if (!window.confirm(`Remove "${o.title}" from the agenda?`)) return;
    setRun((r) => ({ ...r, ordinances: r.ordinances.filter((x) => x.id !== o.id) }));
  }

  function beginVoting() {
    const next = run.ordinances.findIndex((o) => !voteDone(o));
    update({ stage: 'voting', current: next === -1 ? run.ordinances.length - 1 : next });
  }

  async function finish() {
    if (finishing) return;
    setFinishing(true);
    setError('');
    try {
      const res = await fetch('/api/sim-admin/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: run.clientId,
          ordinances: run.ordinances.map((o) => ({
            title: o.title,
            text: o.text,
            effects: o.effects,
            present: o.present,
            ...tally(o),
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) update({ stage: 'recap', recap: data });
      else setError(data.error ?? 'Something went wrong. Please try again.');
    } catch {
      setError('Network error. Please try again.');
    }
    setFinishing(false);
  }

  function startNext() {
    if (!window.confirm('Start a new session? The agenda will be cleared.')) return;
    setRun(newRun());
  }

  const header = (
    <div className='sc-run__bar'>
      <p className='sc-simadmin__welcome'>You're logged in as the Simulation Administrator.</p>
      <button type='button' className='sc-simadmin__logout' onClick={onLogOut}>
        Log out
      </button>
    </div>
  );

  if (run.stage === 'recap' && run.recap) {
    return (
      <div className='sc-run'>
        {header}
        <Recap result={run.recap} onNewSession={startNext} />
      </div>
    );
  }

  if (run.stage === 'voting' && run.ordinances[run.current]) {
    const o = run.ordinances[run.current];
    const allDone = run.ordinances.every(voteDone);
    return (
      <div className='sc-run'>
        {header}
        <Voting
          key={o.id}
          ordinance={o}
          index={run.current}
          count={run.ordinances.length}
          lastPresent={run.ordinances[run.current - 1]?.present ?? null}
          finishing={finishing}
          error={error}
          onChange={(patch) => patchOrdinance(o.id, patch)}
          onNext={() => update({ current: run.current + 1 })}
          onFinish={() => {
            if (allDone) finish();
            else {
              const missing = run.ordinances.findIndex((x) => !voteDone(x));
              update({ current: missing });
            }
          }}
          onBackToAgenda={() => update({ stage: 'agenda' })}
        />
      </div>
    );
  }

  const ready = run.ordinances.length > 0 && !editing;

  return (
    <div className='sc-run'>
      {header}
      <section className='sc-run__agenda' aria-labelledby='sc-run-agenda'>
        <h2 id='sc-run-agenda' className='sc-run__heading'>
          Session agenda
        </h2>
        <p className='sc-run__muted'>
          Add each ordinance on today's agenda. Paste its text to get suggested stat changes, adjust them if you like, then
          start voting.
        </p>

        {run.ordinances.length > 0 && (
          <ol className='sc-run__list'>
            {run.ordinances.map((o, i) =>
              editing !== 'new' && editing?.id === o.id ? (
                <li key={o.id}>
                  <OrdinanceForm initial={o} onSave={saveOrdinance} onCancel={() => setEditing(null)} />
                </li>
              ) : (
                <li key={o.id} className='sc-run__card sc-run__item'>
                  <div className='sc-run__item-main'>
                    <p className='sc-run__item-title'>
                      {i + 1}. {o.title}
                      {voteDone(o) && <span className='sc-run__voted'>Voted</span>}
                    </p>
                    {o.summary && <p className='sc-run__item-summary'>{o.summary}</p>}
                    <EffectChips effects={o.effects} />
                  </div>
                  <div className='sc-run__item-tools'>
                    <button type='button' aria-label='Move up' onClick={() => move(i, -1)} disabled={i === 0 || !!editing}>
                      <ArrowUp size={16} aria-hidden='true' />
                    </button>
                    <button
                      type='button'
                      aria-label='Move down'
                      onClick={() => move(i, 1)}
                      disabled={i === run.ordinances.length - 1 || !!editing}
                    >
                      <ArrowDown size={16} aria-hidden='true' />
                    </button>
                    <button type='button' aria-label={`Edit ${o.title}`} onClick={() => setEditing(o)} disabled={!!editing}>
                      <Pencil size={16} aria-hidden='true' />
                    </button>
                    <button type='button' aria-label={`Remove ${o.title}`} onClick={() => remove(o)} disabled={!!editing}>
                      <Trash2 size={16} aria-hidden='true' />
                    </button>
                  </div>
                </li>
              )
            )}
          </ol>
        )}

        {editing === 'new' ? (
          <OrdinanceForm initial={null} onSave={saveOrdinance} onCancel={() => setEditing(null)} />
        ) : (
          <button type='button' className='sc-run__btn sc-run__add' onClick={() => setEditing('new')} disabled={!!editing}>
            <Plus size={18} aria-hidden='true' /> Add an ordinance
          </button>
        )}

        <div className='sc-run__actions sc-run__start'>
          <button type='button' className='sc-run__btn sc-run__btn--primary' onClick={beginVoting} disabled={!ready}>
            {run.ordinances.some((o) => o.present !== null) ? 'Continue voting' : 'Begin voting'}
          </button>
        </div>
      </section>
    </div>
  );
}
