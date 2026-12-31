import type { Metadata } from "next";
import Link from "next/link";
import { EnterpriseDiagram } from "@/components/EnterpriseDiagram";
import { pageMetadata } from "@/lib/site";

const LEAD = "This demo is intentionally lightweight. Here's how it would run in an enterprise.";

export const metadata: Metadata = pageMetadata({
  title: "Enterprise version | AI-SDLC Maturity Assessor",
  description: LEAD,
  path: "/enterprise",
});

const PIECES = [
  {
    number: "01",
    title: "Sign-in and roles",
    text: "People sign in with their work account through Entra ID, and a role decides what each person can do.",
    example: "Viewers see results; owners edit a roadmap; approvers sign off.",
  },
  {
    number: "02",
    title: "No stored passwords",
    text: "The app proves who it is with Managed Identity, so there are no passwords in the code. Any remaining keys, such as for outside services, sit in Key Vault.",
    example: "",
  },
  {
    number: "03",
    title: "Reminders and approvals",
    text: "Logic Apps or Functions send reminders and wait for a person to approve the next step.",
    example: "A team lead is reminded when a 30-day action is due.",
  },
  {
    number: "04",
    title: "AI where it helps",
    text: "Azure OpenAI or Foundry can draft suggestions. A person always reviews them.",
    example: "Drafting the first version of a roadmap.",
  },
  {
    number: "05",
    title: "Saved records and audit trail",
    text: "Azure SQL or Postgres keeps every record over time, with a log of who changed what.",
    example: "Assessments can be compared quarter over quarter.",
  },
  {
    number: "06",
    title: "Logging",
    text: "Monitor and Application Insights show errors and usage so support can see what happened.",
    example: "",
  },
];

const GOVERNANCE = [
  "Data retention: keep records only as long as the policy says, then archive or delete them.",
  "Access reviews: on a schedule, someone checks who still holds each role.",
  "Human approval gates: automation never closes a decision on its own; a person approves.",
];

export default function EnterprisePage() {
  return (
    <div className="stack">
      <p className="kicker">Reference architecture</p>
      <h1>Enterprise version</h1>
      <p className="lede">{LEAD}</p>
      <p className="muted">
        A generic Azure reference picture for the fictional Northbridge Retail AI maturity
        assessment. Not a live system, and no real company data.
      </p>

      <EnterpriseDiagram />

      <section className="stack" aria-labelledby="pieces-heading">
        <h2 id="pieces-heading">What each piece does</h2>
        <div className="card-grid enterprise-cards">
          {PIECES.map((piece) => (
            <article className="card enterprise-card" key={piece.title}>
              <h3>
                <span className="enterprise-badge">{piece.number}</span>{" "}
                {piece.title}
              </h3>
              <p>{piece.text}</p>
              {piece.example ? <p>{piece.example}</p> : null}
            </article>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="governance-heading">
        <h2 id="governance-heading">Governance</h2>
        <ul>
          {GOVERNANCE.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <p>
        <Link className="footer-link enterprise-back" href="/how-it-was-built">
          ← Back to How it was built
        </Link>
      </p>
    </div>
  );
}
