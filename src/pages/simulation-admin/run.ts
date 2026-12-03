// State for one simulation session (meeting), kept in the browser until the session is finished,
// so a page refresh in the middle of a meeting loses nothing.
import { STAT_KEYS, type Effects, type StatKey, type Stats } from '../../sim/engine';

export type Ballot = 'aye' | 'nay' | 'abstain';

export interface Ordinance {
  id: string;
  title: string;
  text: string;
  summary: string;
  effects: Effects;
  reasons: Partial<Record<StatKey, string>>;
  present: number | null; // members present for this vote
  ballots: Ballot[];      // in the order members voted
  revealed: boolean;      // result shown to the room
}

export interface SessionResult {
  session: number;
  before: Stats;
  after: Stats;
  total: Effects;
  ordinances: {
    title: string;
    effects: Effects;
    present: number;
    ayes: number;
    nays: number;
    abstains: number;
    passed: boolean;
  }[];
}

export interface Run {
  clientId: string;
  stage: 'agenda' | 'voting' | 'recap';
  ordinances: Ordinance[];
  current: number; // ordinance being voted on
  recap: SessionResult | null;
}

const STORAGE_KEY = 'sc-sim-run-v1';

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const newRun = (): Run => ({ clientId: newId(), stage: 'agenda', ordinances: [], current: 0, recap: null });

export function loadRun(): Run {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Run | null;
    if (saved && Array.isArray(saved.ordinances) && saved.clientId) return saved;
  } catch {
    /* storage unavailable or damaged: start fresh */
  }
  return newRun();
}

export function saveRun(run: Run) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(run));
  } catch {
    /* storage unavailable: the session still works, it just won't survive a refresh */
  }
}

export const tally = (o: Ordinance) => ({
  ayes: o.ballots.filter((b) => b === 'aye').length,
  nays: o.ballots.filter((b) => b === 'nay').length,
  abstains: o.ballots.filter((b) => b === 'abstain').length,
});

export const voteDone = (o: Ordinance) => o.present !== null && o.ballots.length >= o.present && o.revealed;

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export const nonZeroEffects = (e: Effects) => STAT_KEYS.filter((k) => e[k] !== 0);
