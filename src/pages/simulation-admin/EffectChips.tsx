import { HIGHER_IS_BETTER, STAT_LABELS, type Effects } from '../../sim/engine';
import { nonZeroEffects, signed } from './run';

// Compact list of an ordinance's stat changes, green when the change is good for the city.
export default function EffectChips({ effects }: { effects: Effects }) {
  const keys = nonZeroEffects(effects);
  if (keys.length === 0) return <p className='sc-run__muted'>No stat changes.</p>;
  return (
    <ul className='sc-run__chips' aria-label='Stat changes'>
      {keys.map((k) => {
        const good = effects[k] > 0 === HIGHER_IS_BETTER[k];
        return (
          <li key={k} className={`sc-run__chip ${good ? 'sc-run__chip--good' : 'sc-run__chip--bad'}`}>
            {STAT_LABELS[k]} {signed(effects[k])}
          </li>
        );
      })}
    </ul>
  );
}
