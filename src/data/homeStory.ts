/*
  Copy, numbers, footnotes and timings for the animated Home story (HomeStory).
  Copied verbatim from the build brief, section 6. Do not reword, round or add a
  stat here without a source; sources are listed in the project doc
  "Home Animated Visual - Stats and Sources".
*/

export type SceneId = '1a' | '1b' | '1c' | '1d' | '2' | '3' | '4';
export type Theme = 'blue' | 'white';

export interface Stat {
  id: string;        // same id in several scenes = the row stays mounted
  value: string;     // AnimatedNumber counts the digits in this text
  text: string;      // description; ends with its footnote marker
  count?: boolean;   // default true; false shows the text immediately
  dimmed?: boolean;  // 0.6 opacity
}

export interface Scene {
  id: SceneId;
  part: 1 | 2 | 3 | 4;
  theme: Theme;
  pill: string;
  title: string;
  holdMs: number;
  stats: Stat[];
  caption?: string;   // the paragraph under the stats (1d, 3)
  footnotes: string[];
}

const LA_2022: Stat = {
  id: 'la-mayor', value: '56%',
  text: 'of registered Los Angeles voters sat out the 2022 mayoral election, compared with 34% in the 2024 presidential election.¹',
};
const LA_2022_SHORT: Stat = {
  ...LA_2022, dimmed: true,
  text: 'of registered Los Angeles voters sat out the 2022 mayoral election.¹',
};
const LA_2026: Stat = {
  id: 'la-county-primary', value: '62%',
  text: 'of registered Los Angeles County voters sat out the June 2026 primary, with the governor’s race and LA’s mayoral race on the ballot.²',
};
const MEETINGS: Stat = {
  id: 'meetings', value: '86%',
  text: 'of U.S. adults did not attend a local government meeting in the past year.³',
};

const FN_LA =
  '¹ J. Hajnal & A. Green, “Big Cities – Tiny Votes?”, Yankelovich Center, UC San Diego (Dec 2024): 43.9% of registered Los Angeles voters cast a ballot in the 2022 mayoral election (929,974 votes) and 66% in the 2024 presidential election. Non-voting shares are 100% minus turnout.';
const FN_COUNTY =
  '² Los Angeles County Registrar-Recorder/County Clerk, certified results of the June 2, 2026 primary: 37.81% turnout among 5,891,851 registered voters.';
const FN_PEW =
  '³ Pew Research Center, “How Americans Are Engaged With News, Politics, Religion and Civic Life” (July 2026); survey fielded Jul 9–Dec 5, 2025, N=5,393.';

export const SCENES: Scene[] = [
  {
    id: '1a', part: 1, theme: 'blue', holdMs: 5500,
    pill: 'THE PROBLEM · PARTICIPATION',
    title: 'Who’s missing from local democracy?',
    stats: [LA_2022], footnotes: [FN_LA],
  },
  {
    id: '1b', part: 1, theme: 'blue', holdMs: 5000,
    pill: 'THE PROBLEM · PARTICIPATION',
    title: 'Who’s missing from local democracy?',
    stats: [LA_2022_SHORT, LA_2026], footnotes: [FN_LA, FN_COUNTY],
  },
  {
    id: '1c', part: 1, theme: 'blue', holdMs: 5000,
    pill: 'THE PROBLEM · PARTICIPATION',
    title: 'Who’s missing from local democracy?',
    stats: [LA_2022_SHORT, { ...LA_2026, dimmed: true }, MEETINGS],
    footnotes: [FN_LA, FN_COUNTY, FN_PEW],
  },
  {
    id: '1d', part: 1, theme: 'blue', holdMs: 7000,
    pill: 'THE PROBLEM · PARTICIPATION',
    title: 'The people who do vote aren’t a cross-section',
    stats: [
      { id: 'age', value: '47% vs 9%', text: 'of registered voters 65+ voted in their last mayoral election, vs. 9% of those ages 18–34, in America’s 30 largest cities.¹' },
      { id: 'gray', value: '14% → 27%', text: 'older homeowners’ share of registered voters vs. their share of voters in off-cycle city elections, across 500 U.S. cities.²' },
      { id: 'own', value: '74%', text: 'of California’s likely voters own their home; 55% of infrequent voters and 60% of unregistered adults rent.³' },
    ],
    caption: 'The same pattern shows up at the meeting table: people who speak at local meetings skew older, male, longtime residents and homeowners, and Zoom meetings haven’t changed that.⁴',
    footnotes: [
      '¹ Who Votes for Mayor?, Portland State University & Knight Foundation (Oct 2016): 46.7% of registered voters over 65 vs. 9% of those 18–34 voted in the last mayoral election in the 30 largest U.S. cities.',
      '² K. Einstein, M. Palmer, E. Hamilton & E. Singer, “The Gray Vote” (Boston University researchers, 2024), 500 U.S. cities of 50,000+ people: older homeowners were about 14% of registered voters but 27.3% of off-cycle electorates (as reported by California YIMBY).',
      '³ PPIC, “California’s Likely Voters” (Sept 2026), seven PPIC Statewide Surveys, Oct 2025–Jul 2026 (4,957 adults, 2,998 likely voters). Chart: adults vs. likely voters, ages 18–34 and 55+, Latino and white.',
      '⁴ K. Einstein, M. Palmer & D. Glick, Perspectives on Politics (2019): Massachusetts planning and zoning meetings; Einstein, Glick, Godinez Puig & Palmer, “Still Muted” (2021) on Zoom meetings.',
    ],
  },
  {
    id: '2', part: 2, theme: 'white', holdMs: 7000,
    pill: 'THE PROBLEM · KNOWLEDGE',
    title: 'We think we know more than we do',
    stats: [
      { id: 'branches', value: '35%', text: 'can’t name all three branches of government; 16% can’t name any.²' },
      { id: 'senate', value: '41%', text: 'know the Senate confirms Cabinet nominees; 53% know a Senate term is six years.³' },
      { id: 'sixten', value: '6 in 10', count: false, text: 'of survey questions about politics were answered correctly by fewer than half of Americans.⁴' },
    ],
    footnotes: [
      '¹ U.S. Chamber of Commerce Foundation, 2025 Civic and Economic Literacy Survey (1,000 adults, June 2025, ±3.1 pts). The 42% “pass” figure is 100% minus the 58% who fail.',
      '² Annenberg Public Policy Center, 2026 Constitution Day Civics Survey (1,034 adults, Aug 6–9, 2026).',
      '³ Weidenbaum Center Survey, Wave 9, fielded by YouGov, June 2026 (n=2,256).',
      '⁴ M. Delli Carpini, “An Overview of the State of Citizens’ Knowledge About Politics” (2005), drawing on Delli Carpini & Keeter, What Americans Know About Politics and Why It Matters (Yale University Press, 1996).',
    ],
  },
  {
    id: '3', part: 3, theme: 'blue', holdMs: 6500,
    pill: 'THE SOLUTION · KNOWLEDGE BUILDS PARTICIPATION',
    title: 'Knowing how it works brings people in',
    stats: [
      { id: 'efficacy', value: '52 → 72%', text: 'confidence that their own vote will be counted as intended, from Americans with low political knowledge to those with high knowledge.¹' },
      { id: 'local', value: '+0.57', text: 'gain in local political efficacy for Philadelphia high schoolers randomly given a local news story instead of a national one.²' },
      { id: 'arrows', value: '↑↑↑', count: false, text: 'More-informed citizens are more likely to vote, work for a party, and attend local community meetings.³' },
    ],
    caption: '86% of Americans agree the country would be stronger if more people understood how government works.⁴',
    footnotes: [
      '¹ Weidenbaum Center Survey, Wave 9 (WashU/YouGov, June 2026, n=2,256): confidence own vote is counted as intended, low (52%) vs. high (72%) political-knowledge groups.',
      '² A. Dym, “Making Civics Salient: Local Political Knowledge for Democratic Participation,” EdWorkingPaper 26-1522, Annenberg Institute at Brown University (July 2026): randomized survey experiment, 586 Philadelphia high school students; comparison group read a national article.',
      '³ Delli Carpini (2005), p. 35, summarizing Delli Carpini & Keeter (1996).',
      '⁴ U.S. Chamber of Commerce Foundation, 2025 Civic and Economic Literacy Survey.',
    ],
  },
  {
    id: '4', part: 4, theme: 'white', holdMs: 9500,
    pill: 'THE SOLUTION · WHY SIM-CIVICS',
    title: 'Sim-Civics turns knowing into doing',
    stats: [],   // scene 4 uses STUDY below
    footnotes: [
      '¹ D. Young, M. Baum & D. Prettyman, “vMOBilize: Gamifying Civic Learning and Political Engagement in a Classroom Context,” Journal of Political Science Education (2019). Quasi-experiment, spring 2016, two mass-media classes at one Mid-Atlantic university: 105 players vs. 149 comparison students (N=254). Figures from the authors’ preprint; “least knowledgeable” = 0–2 of 5 quiz items correct.',
      '² Mathematica study of Democracy Prep (NYC lottery, 1,000+ students, 2016 election), via Education Week (May 2018): +12 pts voting, +16 pts registration. Whole-school model, not a test of Sim-Civics.',
      '³ California Common Cause, “Opening California’s Democracy” (2024): 64 of 115 responding cities; city clerks’ perceptions, not participant counts.',
      '⁴ Gopalan & Jung, Annenberg Institute at Brown (Nov 2022), via Education Week: 18 states’ graduation civics-test rules; voting by 18–22-year-olds, 1996–2020; gain of at most 1.5 points.',
      '⁵ Sim-Civics Project Summary (Oct 2026): 6 modules, 123 slides. Pairing the study’s missions with Sim-Civics features is our own, not a finding of the study.',
    ],
  },
];

/** Number of people (of 20) drawn as dotted outlines, per scene. */
export const MISSING_BY_SCENE: Partial<Record<SceneId, number>> = {
  '1a': 11, '1b': 12, '1c': 17, '3': 17,
};

/** Scene 1d chart. Values are percentage points. */
export const GAP_CHART = {
  heading: 'Likely voters vs. all adults in California',
  rows: [
    { label: 'Ages 18–34', adults: 30, voters: 21 },
    { label: 'Ages 55+',   adults: 36, voters: 49 },
    { label: 'Latino',     adults: 38, voters: 29 },
    { label: 'White',      adults: 35, voters: 47 },
  ],
  legend: [
    'share of all California adults (the whole crowd)',
    'share of likely voters',
    'over-represented',
  ],
};

/** Scene 2 dot grids. */
export const KNOWLEDGE_GRIDS = {
  left:  { pct: 74, filled: 37, color: 'blue',  label: 'say they could explain how government works' },
  right: { pct: 42, filled: 21, color: 'coral', label: 'actually pass a basic civics test¹' },
  total: 50,
  legend: ['= 2 of every 100 U.S. adults', '= the rest'],
};

/** Scene 4. */
export const STUDY = {
  heroLabel: 'THE EVIDENCE · 10-WEEK CLASSROOM STUDY',
  heroValue: '+24 pts',
  heroText: 'more likely to become registered to vote than comparison-class peers, among students who started with the least political knowledge, after 10 weeks of a civic game.¹',
  weeks: 10,
  weeksLabel: '10 weeks · 3–4 new missions a week · teams of 6–8',
  parallelsLabel: 'SIM-CIVICS PARALLELS TO THE STUDY’S MISSIONS',
  parallels: [
    { tag: 'Learn',    name: 'Government Basics',    text: '6 modules, 123 slides.⁵ Study: read, then quiz.' },
    { tag: 'Practice', name: 'Council Simulations', text: 'Study: team challenges ranked by points.' },
    { tag: 'Develop',  name: 'Ideas Workspace',      text: 'Study: weigh in on policy, post from events.' },
  ],
  foundLabel: 'WHAT THE STUDY FOUND',
  found: { id: 'study', value: '+11 vs +5', text: 'Voter registration rose about 11 points among players vs. about 5 in the comparison class. The 6-point gap just missed the usual significance bar (p < .10): a signal, not proof.¹' },
  finePrintLead: 'Fine print:',
  finePrint: ' not a randomized trial. Two college classes at one university, and players started less registered (61% vs. 78%). Students who already knew more showed no significant registration gain.¹',
  otherLabel: 'OTHER EVIDENCE POINTS THE SAME WAY',
  other: [
    { id: 'dp',     value: '+12 pts', text: 'voting by students who won a lottery seat at a citizenship-focused school (Democracy Prep, NYC).²' },
    { id: 'remote', value: '56%',     text: 'of responding California cities said remote public comment increased commenting.³' },
    { id: 'tests',  value: '≤1.5 pts', text: 'gain in youth voting from graduation civics tests alone.⁴' },
  ],
};

// Order in which people become outlines. The first N entries are "missing".
// Entries are indexes into the back→middle→front crowd array (see CrowdArt).
export const GHOST_ORDER = [14, 7, 2, 17, 10, 4, 13, 8, 1, 19, 6, 15, 11, 3, 16, 0, 9, 18, 5, 12];
