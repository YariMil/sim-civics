// ─── Wimbishville simulation math ─────────────────────────────────
// Shared by the website and the server (worker/index.ts), so the recap screen and the
// stats saved for the Simulation page always agree. Ported from the Unity project
// (GlobalLogic.findTotalEffects + ResultsLogic.updateStats).

export const STAT_KEYS = ['environment', 'economy', 'tax', 'education', 'livability', 'crime'] as const;
export type StatKey = (typeof STAT_KEYS)[number];

// The six stats ordinances change, plus Approval, which is worked out from the others.
export type Stats = Record<StatKey | 'approval', number>;
export type Effects = Record<StatKey, number>;

export const STAT_LABELS: Record<StatKey | 'approval', string> = {
  environment: 'Environment',
  economy: 'Economy',
  tax: 'Average Tax Rate',
  education: 'Education',
  livability: 'Ease of Living',
  crime: 'Crime',
  approval: 'Government Approval',
};

// For Tax and Crime a lower number is better for the city.
export const HIGHER_IS_BETTER: Record<StatKey | 'approval', boolean> = {
  environment: true,
  economy: true,
  tax: false,
  education: true,
  livability: true,
  crime: false,
  approval: true,
};

// How far one ordinance can move one stat, either way.
export const MAX_EFFECT = 10;

// The session's combined changes are multiplied by this before they're applied (Unity used 5).
// e.g. a +3 becomes +5 points, a -9 becomes -15.
export const EFFECT_MULTIPLIER = 1.7;

// ── Tie-ins: how stats pull on each other after each session ──
// Same numbers as the Unity version. Each runs once per session, in this order.
export const TIE_INS = {
  economyPerCrime: -0.1,      // economy loses 0.1 points per point of crime
  economyPerTax: -0.05,       // ...and 0.05 per point of tax
  crimePerWeakEconomy: 0.1,   // crime rises 0.1 per point the economy is below 50 (falls when above)
  livabilityPerEconomy: 0.1,  // ease of living rises 0.1 per point the economy is above 50
  livabilityPerCrime: -0.1,   // ...and loses 0.1 per point of crime
  approvalWeight: 0.15,       // each stat's share of approval (tax and crime count in reverse)
};

export const emptyEffects = (): Effects =>
  Object.fromEntries(STAT_KEYS.map((k) => [k, 0])) as Effects;

export const clampEffect = (n: unknown) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(-MAX_EFFECT, Math.min(MAX_EFFECT, v)) : 0;
};

const clampStat = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

// C# (int) casts drop the fraction toward zero; Math.trunc does the same.
const t = Math.trunc;

export const votePasses = (ayes: number, nays: number) => ayes > nays;

// Adds up the changes from every ordinance that passed.
export function combineEffects(ordinances: { passed: boolean; effects: Effects }[]): Effects {
  const total = emptyEffects();
  for (const o of ordinances) {
    if (!o.passed) continue;
    for (const k of STAT_KEYS) total[k] += o.effects[k];
  }
  return total;
}

export function approvalFor(s: Record<StatKey, number>) {
  let sum = 0;
  for (const k of STAT_KEYS) sum += (HIGHER_IS_BETTER[k] ? s[k] : 100 - s[k]) * TIE_INS.approvalWeight;
  return t(sum);
}

// Multiplies a combined change and rounds half away from zero, so +5 and -5 both become 9 points.
export const scaled = (change: number) => Math.sign(change) * Math.round(Math.abs(change) * EFFECT_MULTIPLIER);

// The city's stats after a session: passed ordinances first (times the multiplier, rounded),
// then the tie-ins, then approval. Every stat stays between 0 and 100.
export function applySession(before: Stats, total: Effects): Stats {
  const s = { ...before };
  for (const k of STAT_KEYS) s[k] = clampStat(s[k] + scaled(total[k]));

  s.economy = clampStat(s.economy + t(TIE_INS.economyPerCrime * s.crime) + t(TIE_INS.economyPerTax * s.tax));
  s.crime = clampStat(s.crime + t(TIE_INS.crimePerWeakEconomy * (50 - s.economy)));
  s.livability = clampStat(
    s.livability + t(TIE_INS.livabilityPerEconomy * (s.economy - 50)) + t(TIE_INS.livabilityPerCrime * s.crime)
  );
  s.approval = approvalFor(s);
  return s;
}
