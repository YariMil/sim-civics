import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  FilePen,
  ImageIcon,
  Landmark,
  MessagesSquare,
  RotateCcw,
  Stamp,
  TrendingUp,
  Vote,
  type LucideIcon,
} from 'lucide-react';
import {
  howItWorksIntro,
  howItWorksSteps,
  picturesIntro,
  pictures,
  statsIntro,
  stats,
  approvalStat,
  latestMeetingPhoto,
  type SimulationPicture,
  type SimulationStat,
  type StepIcon,
} from '../data/simulationAbout';

// The "About the Simulation" tab (plus the stats block shown above the tabs). All text and pictures come from src/data/simulationAbout.ts;
// anything left empty there shows as a placeholder.

function Text({ value, fallback }: { value: string; fallback: string }) {
  return value ? <>{value}</> : <span className="sc-about__placeholder">{fallback}</span>;
}

const stepIcons: Record<StepIcon, LucideIcon> = {
  submit: FilePen,
  debate: MessagesSquare,
  vote: Vote,
  sign: Stamp,
  stats: TrendingUp,
  council: Landmark,
};

// Framed photo from the latest meeting, shown beside the page intro.
export function LatestMeetingPhoto() {
  const pic = latestMeetingPhoto;
  return (
    <figure className="sc-sim__hero-photo">
      <div className="sc-sim__hero-frame">
        {pic.src ? (
          <img src={pic.src} alt={pic.alt} className="sc-sim__hero-img" />
        ) : (
          <div className="sc-sim__hero-img sc-sim__hero-img--empty" aria-hidden="true">
            <Camera size={40} />
            <span>Latest meeting photo</span>
          </div>
        )}
      </div>
      {pic.caption && <figcaption className="sc-sim__hero-caption">{pic.caption}</figcaption>}
    </figure>
  );
}

// Muted red → green. `pct` is 0-100; when lower is better the scale is flipped,
// so the colour always reflects how good the value is for the city.
export function statColor(pct: number, higherIsBetter: boolean) {
  const good = higherIsBetter ? pct : 100 - pct;
  return `hsl(${good * 1.2}, 38%, 50%)`;
}

// "By the Numbers" — shown on the Simulation page right under the overview, above the tabs,
// so every visitor sees it.
// One stat card: the live number when there is one, otherwise the value from simulationAbout.ts.
function StatTile({ stat, live }: { stat: SimulationStat; live: LiveStats | null }) {
  const liveValue = live?.stats[stat.key];
  const value = typeof liveValue === 'number' ? String(liveValue) : stat.value;
  const n = Number.parseFloat(value);
  const pct = Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
  return (
    <div className="sc-about__stat">
      <dt className="sc-about__stat-label">
        <Text value={stat.label} fallback="Stat name" />
      </dt>
      <dd className="sc-about__stat-value">
        <Text value={value} fallback="00" />
      </dd>
      <dd className="sc-about__stat-track">
        <div
          className="sc-about__stat-bar"
          role="meter"
          aria-label={stat.label || 'Stat'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          style={{ width: `${pct}%`, background: statColor(pct, stat.higherIsBetter) }}
        />
      </dd>
      <dd className="sc-about__stat-desc">
        <Text value={stat.description} fallback="What this stat measures." />
      </dd>
    </div>
  );
}

type LiveStats = { stats: Partial<Record<string, number>>; sessions: number; updatedAt: number | null };

export function SimulationStats() {
  // Live numbers from the simulation; until they load (or if they can't), the values in simulationAbout.ts show.
  const [live, setLive] = useState<LiveStats | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/sim/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: LiveStats | null) => {
        if (!cancelled && d?.stats) setLive(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="sc-about-stats" className="sc-sim__section">
      <h2 id="sc-about-stats" className="sc-sim__heading">Current Simulated City Statistics</h2>
      <p className="sc-sim__sub">
        <Text value={statsIntro} fallback="A line introducing the stats." />
      </p>
      {live?.updatedAt && (
        <p className="sc-sim__sub">
          Updated after Session {live.sessions} on{' '}
          {new Date(live.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.
        </p>
      )}

      <dl className="sc-about__stats">
        {stats.map((stat, i) => (
          <StatTile key={i} stat={stat} live={live} />
        ))}
      </dl>
      <dl className="sc-about__stats sc-about__stats--approval">
        <StatTile stat={approvalStat} live={live} />
      </dl>
    </section>
  );
}

export default function SimulationAbout() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<SimulationPicture | null>(null);

  const enlarge = (pic: SimulationPicture) => {
    setOpen(pic);
    dialogRef.current?.showModal();
  };

  return (
    <>
      {/* ── HOW IT WORKS ── */}
      <section aria-labelledby="sc-about-how" className="sc-sim__section">
        <h2 id="sc-about-how" className="sc-sim__heading">How It Works</h2>
        <p className="sc-sim__sub">
          <Text value={howItWorksIntro} fallback="Intro paragraph about how the simulation works." />
        </p>

        <div className="sc-about__flow">
          <ol className="sc-about__steps">
            {howItWorksSteps.map((step, i) => {
              const Icon = stepIcons[step.icon] ?? Landmark;
              return (
                <li key={i} className="sc-about__step">
                  <div className="sc-about__step-badge" aria-hidden="true">
                    <Icon size={34} strokeWidth={1.75} />
                    <span className="sc-about__step-num">{i + 1}</span>
                  </div>
                  <h3 className="sc-about__step-title">
                    <Text value={step.title} fallback={`Step ${i + 1} title`} />
                  </h3>
                  <p className="sc-about__step-text">
                    <Text value={step.text} fallback="What happens in this step." />
                  </p>
                  {i < howItWorksSteps.length - 1 && (
                    <span className="sc-about__step-arrow" aria-hidden="true">
                      <ArrowRight size={38} strokeWidth={2.25} />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          {/* Loop back from the last step to the first: the process repeats */}
          {howItWorksSteps.length > 1 && (
            <div className="sc-about__loop">
              <span className="sc-about__loop-line" aria-hidden="true" />
              <span className="sc-about__loop-label">
                <RotateCcw size={18} strokeWidth={2.25} aria-hidden="true" />
                Repeat: back to step 1 for the next ordinance
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ── PICTURES ── */}
      <section aria-labelledby="sc-about-pics" className="sc-sim__section">
        <h2 id="sc-about-pics" className="sc-sim__heading">From the Simulation</h2>
        <p className="sc-sim__sub">
          <Text value={picturesIntro} fallback="A line introducing the pictures." />
        </p>

        <div className="sc-about__gallery">
          {pictures.map((pic, i) => (
            <figure key={i} className="sc-about__figure">
              {pic.src ? (
                <button
                  type="button"
                  className="sc-about__photo-btn"
                  onClick={() => enlarge(pic)}
                  aria-label={`Enlarge picture: ${pic.alt || pic.caption || `picture ${i + 1}`}`}
                >
                  <img src={pic.src} alt={pic.alt} loading="lazy" className="sc-about__photo" />
                </button>
              ) : (
                <div className="sc-about__photo sc-about__photo--empty" aria-hidden="true">
                  <ImageIcon size={36} />
                  <span>Picture {i + 1}</span>
                </div>
              )}
              <figcaption className="sc-about__caption">
                <Text value={pic.caption} fallback="Caption" />
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Enlarged picture */}
      <dialog
        ref={dialogRef}
        className="sc-about__lightbox"
        onClose={() => setOpen(null)}
        onClick={(e) => { if (e.target === e.currentTarget) dialogRef.current?.close(); }}
      >
        {open && (
          <figure>
            <img src={open.src} alt={open.alt} />
            {open.caption && <figcaption>{open.caption}</figcaption>}
          </figure>
        )}
        <form method="dialog">
          <button className="sc-about__lightbox-close">Close</button>
        </form>
      </dialog>
    </>
  );
}
