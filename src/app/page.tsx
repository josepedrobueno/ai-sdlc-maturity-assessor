import type { Metadata } from "next";
import Link from "next/link";
import { sampleResultsPath } from "@/lib/sample";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  return (
    <div className="stack">
      <p className="kicker">Portfolio demo</p>
      <h1>AI-SDLC Maturity Assessor</h1>
      <p className="lede">
        Answer 18 questions across six areas. Get a maturity score and a
        30/60/90-day roadmap.
      </p>
      <div className="actions">
        <Link className="button" href="/assess">
          Start assessment
        </Link>
        <Link className="button secondary" href={sampleResultsPath()}>
          See sample results
        </Link>
      </div>
      <p className="muted">
        This demo uses fictional data, including the sample company Northbridge
        Retail. Nothing is sent to a server.
      </p>
      <section className="card-grid three" aria-label="What you get">
        <article className="card">
          <h2>Six areas</h2>
          <p className="muted">
            Assistants, review and testing, agents, governance, metrics, and
            enablement.
          </p>
        </article>
        <article className="card">
          <h2>Clear scores</h2>
          <p className="muted">
            Overall and per-area maturity from 1 Ad hoc to 5 AI-native.
          </p>
        </article>
        <article className="card">
          <h2>Next 90 days</h2>
          <p className="muted">
            A prioritized roadmap, quick wins, and labeled ROI estimates.
          </p>
        </article>
      </section>
    </div>
  );
}
