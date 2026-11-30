import { useId, useState } from 'react';
import { Check, CircleSlash, Undo2, X } from 'lucide-react';
import { votePasses } from '../../sim/engine';
import EffectChips from './EffectChips';
import { tally, type Ballot, type Ordinance } from './run';

// One ordinance's vote: how many are present, then each member's vote, then the result for the room.
export default function Voting({
  ordinance,
  index,
  count,
  lastPresent,
  finishing,
  error,
  onChange,
  onNext,
  onFinish,
  onBackToAgenda,
}: {
  ordinance: Ordinance;
  index: number;
  count: number;
  lastPresent: number | null;
  finishing: boolean;
  error: string;
  onChange: (patch: Partial<Ordinance>) => void;
  onNext: () => void;
  onFinish: () => void;
  onBackToAgenda: () => void;
}) {
  const uid = useId();
  const [present, setPresent] = useState(String(ordinance.present ?? lastPresent ?? ''));
  const o = ordinance;
  const t = tally(o);
  const isLast = index === count - 1;
  const presentNum = Number(present);
  const presentOk = Number.isInteger(presentNum) && presentNum >= 1 && presentNum <= 500;

  const cast = (b: Ballot) => onChange({ ballots: [...o.ballots, b] });
  const restart = () => onChange({ present: null, ballots: [], revealed: false });

  return (
    <section className='sc-run__voting' aria-labelledby={`${uid}-title`}>
      <p className='sc-run__eyebrow'>
        Ordinance {index + 1} of {count}
      </p>
      <h2 id={`${uid}-title`} className='sc-run__vote-title'>
        {o.title}
      </h2>
      {o.summary && <p className='sc-run__vote-summary'>{o.summary}</p>}
      <div className='sc-run__vote-effects'>
        <p className='sc-run__muted'>If it passes:</p>
        <EffectChips effects={o.effects} />
      </div>

      {o.present === null && (
        <form
          className='sc-run__card sc-run__present'
          onSubmit={(e) => {
            e.preventDefault();
            if (presentOk) onChange({ present: presentNum, ballots: [], revealed: false });
          }}
        >
          <label htmlFor={`${uid}-present`}>How many members are present?</label>
          <div className='sc-run__present-row'>
            <input
              id={`${uid}-present`}
              type='number'
              min={1}
              max={500}
              value={present}
              onChange={(e) => setPresent(e.target.value)}
              autoFocus
            />
            <button type='submit' className='sc-run__btn sc-run__btn--primary' disabled={!presentOk}>
              Start voting
            </button>
          </div>
        </form>
      )}

      {o.present !== null && o.ballots.length < o.present && (
        <div className='sc-run__card sc-run__ballot'>
          <p className='sc-run__ballot-count' aria-live='polite'>
            Member {o.ballots.length + 1} of {o.present}
          </p>
          <div className='sc-run__ballot-buttons'>
            <button type='button' className='sc-run__vote sc-run__vote--aye' onClick={() => cast('aye')}>
              <Check size={28} aria-hidden='true' /> Aye
            </button>
            <button type='button' className='sc-run__vote sc-run__vote--nay' onClick={() => cast('nay')}>
              <X size={28} aria-hidden='true' /> Nay
            </button>
            <button type='button' className='sc-run__vote sc-run__vote--abstain' onClick={() => cast('abstain')}>
              <CircleSlash size={28} aria-hidden='true' /> Abstain
            </button>
          </div>
          <div className='sc-run__actions'>
            <button
              type='button'
              className='sc-run__btn'
              onClick={() => onChange({ ballots: o.ballots.slice(0, -1) })}
              disabled={o.ballots.length === 0}
            >
              <Undo2 size={16} aria-hidden='true' /> Undo last vote
            </button>
            <button type='button' className='sc-run__btn' onClick={restart}>
              Restart this vote
            </button>
          </div>
        </div>
      )}

      {o.present !== null && o.ballots.length >= o.present && !o.revealed && (
        <div className='sc-run__card sc-run__reveal'>
          <p>All {o.present} votes are in.</p>
          <div className='sc-run__actions'>
            <button type='button' className='sc-run__btn sc-run__btn--primary' onClick={() => onChange({ revealed: true })}>
              Reveal the result
            </button>
            <button
              type='button'
              className='sc-run__btn'
              onClick={() => onChange({ ballots: o.ballots.slice(0, -1) })}
            >
              <Undo2 size={16} aria-hidden='true' /> Undo last vote
            </button>
          </div>
        </div>
      )}

      {o.revealed && (
        <div className='sc-run__result' aria-live='polite'>
          <p className={`sc-run__verdict ${votePasses(t.ayes, t.nays) ? 'sc-run__verdict--pass' : 'sc-run__verdict--fail'}`}>
            {votePasses(t.ayes, t.nays) ? 'Passed' : 'Failed'}
          </p>
          <dl className='sc-run__tally'>
            <div>
              <dt>Ayes</dt>
              <dd>{t.ayes}</dd>
            </div>
            <div>
              <dt>Nays</dt>
              <dd>{t.nays}</dd>
            </div>
            <div>
              <dt>Abstain</dt>
              <dd>{t.abstains}</dd>
            </div>
          </dl>
          <div className='sc-run__actions'>
            {isLast ? (
              <button type='button' className='sc-run__btn sc-run__btn--primary' onClick={onFinish} disabled={finishing}>
                {finishing ? 'Saving…' : 'Finish session and update stats'}
              </button>
            ) : (
              <button type='button' className='sc-run__btn sc-run__btn--primary' onClick={onNext}>
                Next ordinance
              </button>
            )}
            <button type='button' className='sc-run__btn' onClick={restart} disabled={finishing}>
              Redo this vote
            </button>
          </div>
          {error && <p role='alert' className='sc-run__error'>{error}</p>}
        </div>
      )}

      <button type='button' className='sc-run__link' onClick={onBackToAgenda}>
        Back to the agenda
      </button>
    </section>
  );
}
