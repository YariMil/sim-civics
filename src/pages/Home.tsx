import { Link } from 'react-router-dom';
import HomeStory from '../components/home-story/HomeStory';
import './Home.css';

/*
  Home page — recreated from the Figma "Full" page → "Home" frame (1440 × 2048).
  Section 1 ("Home1") is the blue hero. Below it, the animated story (HomeStory)
  replaces the old "Participation Gap" block. Section 2 ("Home2") is the white
  About section.

  The header and footer are rendered by App.tsx (SimCivicsTop / SimCivicsBottom),
  so they are intentionally not part of this file.

  Links:
    • "Ideas Workspace" card     → /ideas (sends signed-out visitors to Log In first)
    • "Council Simulations" card → /simulation
    • "Government Basics" card   → /resources (the learning modules)
    • "Sign Up!" button          → /sign-up (goes to /account if already signed in)
    • "Contact Us!" button       → /contact

  Logo: /images/sim-civics-logo.png
*/
export default function Home() {
  return (
    <main className="sc-home">
      {/* ═════════ Home1 — blue hero ═════════ */}
      <section className="sc-home__hero">
        <img
          className="sc-home__logo"
          src="/images/sim-civics-logo.png"
          alt="Sim-Civics logo"
          width={260}
          height={260}
        />

        <h1 className="sc-home__headline">
          Sim-Civics supports local advocacy through deliberation, action, and learning.
        </h1>

        <p className="sc-home__mission">
          Most civic education stops at the federal level. Sim-Civics starts where policy actually
          touches your life — the LA City Council. We believe every Angeleno deserves to understand
          the meetings where housing, transportation, and budget decisions get made.
        </p>

        <div className="sc-home__cards">
          {/* Ideas Workspace — links to /ideas */}
          <Link to="/ideas" className="sc-home__card sc-home__card--link">
            <h2 className="sc-home__card-title">Ideas Workspace</h2>
            <p className="sc-home__card-text">
              Record and refine your ideas for local action, track their development, and share
              proposals with city council members.
            </p>
            <span className="sc-home__card-label">Develop</span>
          </Link>

          {/* Council Simulations — links to /simulation */}
          <Link to="/simulation" className="sc-home__card sc-home__card--link">
            <h2 className="sc-home__card-title">City Council Simulation</h2>
            <p className="sc-home__card-text">
              Check out the current record of the Sim-Civics city council simulation run at Harvard-Westlake.
            </p>
            <span className="sc-home__card-label sc-home__card-label--practice">Learn More</span>
          </Link>

          {/* Government Basics — links to /resources */}
          <Link to="/resources" className="sc-home__card sc-home__card--link">
            <h2 className="sc-home__card-title">Government Basics</h2>
            <p className="sc-home__card-text">
              Explore accessible explanations of how local government works and how residents can
              participate.
            </p>
            <span className="sc-home__card-label">Learn</span>
          </Link>
        </div>
      </section>

      {/* Animated story: who is missing from local democracy, and how Sim-Civics helps */}
      <HomeStory />

      {/* ═════════ Home2 — white About section ═════════ */}
      <section className="sc-home__info">
        <div className="sc-home__info-inner">

          {/* About Sim-Civics */}
          <div className="sc-home__heading sc-home__heading--about">
            <h2>About Sim-Civics</h2>
            <span className="sc-home__rule" aria-hidden="true" />
          </div>

          <p className="sc-home__about-text">
            Sim-Civics was started by a group of 3 young students (Yaroslav Milakin, Hal Craig, and
            Ethan Bai) who saw a big gap in civic education: Modern curricula barely cover local
            government and how it works! Given that local government affects everything from taxes
            to the stop signs placed around your block, we wanted to create a place where people can
            come to learn, explore, and connect with each other in their ideas to make their
            community better. Although we focused on Los Angeles specifically, we by no means want
            to restrict ourselves and are always looking for partners with who to expand our civic
            knowledge to other communities!
          </p>

          <div className="sc-home__actions">
            {/* Sign Up! — links to /sign-up */}
            <Link to="/sign-up" className="sc-home__btn sc-home__btn--signup">
              Sign Up!
            </Link>
            {/* Contact Us! — links to /contact */}
            <Link to="/contact" className="sc-home__btn">
              Contact Us!
            </Link>
          </div>

        </div>
      </section>
    </main>
  );
}
