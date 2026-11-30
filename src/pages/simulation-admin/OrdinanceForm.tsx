import { useId, useState, type FormEvent } from 'react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import {
  HIGHER_IS_BETTER,
  MAX_EFFECT,
  STAT_KEYS,
  STAT_LABELS,
  clampEffect,
  emptyEffects,
  type StatKey,
} from '../../sim/engine';
import { newId, type Ordinance } from './run';

// Add or edit one ordinance: paste its text, get suggested stat changes from the AI, adjust them, save.
export default function OrdinanceForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Ordinance | null;
  onSave: (o: Ordinance) => void;
  onCancel: () => void;
}) {
  const uid = useId();
  const [draft, setDraft] = useState<Ordinance>(
    () =>
      initial ?? {
        id: newId(),
        title: '',
        text: '',
        summary: '',
        effects: emptyEffects(),
        reasons: {},
        present: null,
        ballots: [],
        revealed: false,
      }
  );
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');

  const set = (patch: Partial<Ordinance>) => setDraft((d) => ({ ...d, ...patch }));
  const setEffect = (k: StatKey, v: number) => set({ effects: { ...draft.effects, [k]: clampEffect(v) } });

  async function askAi() {
    if (asking) return;
    setAsking(true);
    setError('');
    try {
      const res = await fetch('/api/sim-admin/effects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: draft.title, text: draft.text }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDraft((d) => ({ ...d, effects: data.effects, reasons: data.reasons, summary: data.summary || d.summary }));
      } else {
        setError(data.error ?? 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    }
    setAsking(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    onSave({ ...draft, title: draft.title.trim() || 'Untitled ordinance' });
  }

  return (
    <form className='sc-run__card sc-run__form' onSubmit={onSubmit}>
      <h3 className='sc-run__card-title'>{initial ? 'Edit ordinance' : 'Add an ordinance'}</h3>

      <div className='sc-run__field'>
        <label htmlFor={`${uid}-title`}>Title</label>
        <input
          id={`${uid}-title`}
          type='text'
          maxLength={200}
          placeholder='e.g. Ordinance 15: Clean Streets Act'
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
        />
      </div>

      <div className='sc-run__field'>
        <label htmlFor={`${uid}-text`}>Ordinance text</label>
        <textarea
          id={`${uid}-text`}
          rows={10}
          maxLength={30000}
          placeholder='Paste the full text of the ordinance.'
          value={draft.text}
          onChange={(e) => set({ text: e.target.value })}
        />
      </div>

      <div className='sc-run__ai-row'>
        <button
          type='button'
          className='sc-run__btn sc-run__btn--primary'
          onClick={askAi}
          disabled={asking || !draft.text.trim()}
        >
          <Sparkles size={18} aria-hidden='true' />
          {asking ? 'Rating the ordinance…' : 'Get stat changes from AI'}
        </button>
        <p className='sc-run__muted'>Or set the changes yourself below.</p>
      </div>
      {error && <p role='alert' className='sc-run__error'>{error}</p>}

      {draft.summary && (
        <p className='sc-run__summary'>
          <strong>Summary:</strong> {draft.summary}
        </p>
      )}

      <fieldset className='sc-run__effects'>
        <legend>
          Stat changes (−{MAX_EFFECT} to +{MAX_EFFECT}). Applied only if the ordinance passes.
        </legend>
        {STAT_KEYS.map((k) => {
          const v = draft.effects[k];
          const good = v !== 0 && v > 0 === HIGHER_IS_BETTER[k];
          return (
            <div key={k} className='sc-run__effect'>
              <label htmlFor={`${uid}-${k}`} className='sc-run__effect-label'>
                {STAT_LABELS[k]}
                {!HIGHER_IS_BETTER[k] && <span className='sc-run__muted'> (lower is better)</span>}
              </label>
              <div className='sc-run__stepper'>
                <button
                  type='button'
                  aria-label={`Lower ${STAT_LABELS[k]}`}
                  onClick={() => setEffect(k, v - 1)}
                  disabled={v <= -MAX_EFFECT}
                >
                  <Minus size={16} aria-hidden='true' />
                </button>
                <input
                  id={`${uid}-${k}`}
                  type='number'
                  min={-MAX_EFFECT}
                  max={MAX_EFFECT}
                  step={1}
                  value={v}
                  className={v === 0 ? '' : good ? 'sc-run__num--good' : 'sc-run__num--bad'}
                  onChange={(e) => setEffect(k, Number(e.target.value))}
                />
                <button
                  type='button'
                  aria-label={`Raise ${STAT_LABELS[k]}`}
                  onClick={() => setEffect(k, v + 1)}
                  disabled={v >= MAX_EFFECT}
                >
                  <Plus size={16} aria-hidden='true' />
                </button>
              </div>
              {draft.reasons[k] && <p className='sc-run__reason'>AI: {draft.reasons[k]}</p>}
            </div>
          );
        })}
      </fieldset>

      <div className='sc-run__actions'>
        <button type='submit' className='sc-run__btn sc-run__btn--primary'>
          Save ordinance
        </button>
        <button type='button' className='sc-run__btn' onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
