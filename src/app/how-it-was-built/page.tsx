import Link from "next/link";
import { WhiteboardVideo } from "@/components/WhiteboardVideo";

const STEPS = [
  "Written tickets",
  "AI coding agents implement and test",
  "Automated checks",
  "Review of proof",
  "Owner play-test",
  "Owner merge",
  "Vercel production release",
];

export default function HowItWasBuiltPage() {
  return (
    <div className="stack">
      <p className="kicker">Approach and infrastructure</p>
      <h1>How it was built</h1>
      <p className="lede">
        AI coding agents implemented this demo from written tickets. People
        reviewed the proof, and the owner play-tests before any merge.
      </p>

      <section className="stack" aria-labelledby="diagram-heading">
        <h2 id="diagram-heading">Build process</h2>
        <p id="diagram-desc">
          The work moves in order from written tickets, to implementation and
          tests by AI coding agents, to automated checks, to review of proof, to
          owner play-test, to owner merge, and finally to a Vercel production
          release after that merge.
        </p>
        <ol className="diagram horizontal" aria-describedby="diagram-desc">
          {STEPS.map((step, index) => (
            <li key={step}>
              <p className="step-index">Step {index + 1}</p>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="stack">
        <h2>AI coding agents and human review</h2>
        <p>
          Agents can turn a ticket into code, tests, and screenshots quickly.
          They still need a person to judge whether the result matches the
          ticket, the brand, and the accessibility rules. In this project,
          agents implement and test; a reviewer checks the proof; the owner
          play-tests and is the only one who merges.
        </p>
      </section>

      <section className="stack">
        <h2>Enterprise version</h2>
        <p>
          This demo stays in the browser, with no sign-in and no database. An
          enterprise version would add those controls.{" "}
          <Link className="footer-link" href="/enterprise">
            See the enterprise reference page
          </Link>
          .
        </p>
      </section>

      <WhiteboardVideo />

      <details className="panel">
        <summary>Technical detail</summary>
        <div className="stack">
          <p>
            The app is a static Next.js site using React and TypeScript in
            strict mode. Questions, sample answers, and roadmap actions are
            typed local data in the bundle.
          </p>
          <p>
            Scoring, roadmap selection, ROI, and URL encoding are pure
            functions with unit tests. The same answers always produce the same
            scores and the same roadmap. No live AI model or paid API is
            called.
          </p>
          <p>
            Progress stays in browser storage. Shared results use a versioned
            URL fragment, so the answers are not sent to a server. There is no
            login and no database.
          </p>
          <p>
            Unit tests cover the rules. End-to-end tests cover the assessment,
            sample results, sharing, and this page. The production build is
            static files that Vercel can serve from its CDN, with a preview
            deployment for each branch and a production release only after the
            owner merges.
          </p>
        </div>
      </details>
    </div>
  );
}
