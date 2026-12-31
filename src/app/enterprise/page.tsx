import type { Metadata } from "next";
import Link from "next/link";

const ENTERPRISE_URL = "https://ai-sdlc-maturity-assessor.vercel.app/enterprise";
const OG_IMAGE = "https://ai-sdlc-maturity-assessor.vercel.app/og.png";

export const metadata: Metadata = {
  title: "Enterprise version · AI-SDLC Maturity Assessor",
  description:
    "How this lightweight maturity assessment demo would run for a larger organization, with sign-in, approvals, saved records, and logging.",
  alternates: {
    canonical: ENTERPRISE_URL,
  },
  openGraph: {
    title: "Enterprise version · AI-SDLC Maturity Assessor",
    description:
      "How this lightweight maturity assessment demo would run for a larger organization, with sign-in, approvals, saved records, and logging.",
    url: ENTERPRISE_URL,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Enterprise version · AI-SDLC Maturity Assessor",
    description:
      "How this lightweight maturity assessment demo would run for a larger organization, with sign-in, approvals, saved records, and logging.",
    images: [OG_IMAGE],
  },
};

const PIECES = [
  {
    title: "Sign-in and roles",
    text: "People sign in with Entra ID. A role decides who can view results, edit a roadmap, or approve a change.",
  },
  {
    title: "No stored passwords",
    text: "The app uses Managed Identity to reach other services. Secrets stay in Key Vault, not in the code.",
  },
  {
    title: "Reminders and approvals",
    text: "Logic Apps or Functions send reminders and wait for a person to approve the next step.",
  },
  {
    title: "AI where it helps",
    text: "Azure OpenAI or Foundry can draft suggestions. A person still reviews anything that affects a team.",
  },
  {
    title: "Saved records and audit trail",
    text: "Azure SQL or Postgres keeps assessments over time, with a record of who changed what.",
  },
  {
    title: "Logging",
    text: "Monitor and Application Insights show errors and usage so support can see what happened.",
  },
];

const GOVERNANCE = [
  "Keep assessment records only as long as the retention rule allows.",
  "Review who has access on a regular schedule.",
  "Require human approval before a roadmap change is treated as final.",
];

export default function EnterprisePage() {
  return (
    <div className="stack">
      <p className="kicker">Reference architecture</p>
      <h1>Enterprise version</h1>
      <p className="lede">
        This demo is intentionally lightweight. Here&apos;s how it would run in
        an enterprise.
      </p>
      <p className="muted">
        This is a generic Azure reference picture for a fictional company. It is
        not a live system, and it does not use real company data.
      </p>

      <figure className="enterprise-figure">
        <svg
          className="enterprise-diagram-wide"
          viewBox="0 0 720 420"
          role="img"
          aria-labelledby="enterprise-diagram-title enterprise-diagram-desc"
        >
          <title id="enterprise-diagram-title">
            Generic enterprise flow for the maturity assessor
          </title>
          <desc id="enterprise-diagram-desc">
            A person signs in, the app checks roles, saved records and secrets
            stay in managed services, optional AI drafts a suggestion, and a
            person approves the result. Logging sits beside the flow.
          </desc>
          <rect x="16" y="24" width="150" height="64" fill="#FFFFFF" stroke="#0F1B2D" strokeWidth="2" />
          <text x="91" y="52" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            Person
          </text>
          <text x="91" y="72" textAnchor="middle" fill="#5D6574" fontSize="12">
            Signs in
          </text>

          <rect x="206" y="24" width="150" height="64" fill="#FFFFFF" stroke="#0F1B2D" strokeWidth="2" />
          <text x="281" y="52" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            Entra ID
          </text>
          <text x="281" y="72" textAnchor="middle" fill="#5D6574" fontSize="12">
            Roles
          </text>

          <rect x="396" y="24" width="150" height="64" fill="#FFFFFF" stroke="#0F1B2D" strokeWidth="2" />
          <text x="471" y="52" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            App
          </text>
          <text x="471" y="72" textAnchor="middle" fill="#5D6574" fontSize="12">
            Assessment
          </text>

          <rect x="556" y="24" width="148" height="64" fill="#0F1B2D" stroke="#0F1B2D" strokeWidth="2" />
          <text x="630" y="52" textAnchor="middle" fill="#F7F5F0" fontSize="14" fontWeight="700">
            Approval
          </text>
          <text x="630" y="72" textAnchor="middle" fill="#F7F5F0" fontSize="12">
            Human gate
          </text>

          <line x1="166" y1="56" x2="206" y2="56" stroke="#0F1B2D" strokeWidth="2" />
          <line x1="356" y1="56" x2="396" y2="56" stroke="#0F1B2D" strokeWidth="2" />
          <line x1="546" y1="56" x2="556" y2="56" stroke="#0F1B2D" strokeWidth="2" />
          <rect x="548" y="52" width="8" height="8" fill="#F5B700" />

          <rect x="36" y="150" width="200" height="70" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="136" y="180" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            Managed Identity
          </text>
          <text x="136" y="200" textAnchor="middle" fill="#5D6574" fontSize="12">
            Key Vault secrets
          </text>

          <rect x="260" y="150" width="200" height="70" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="360" y="180" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            Logic Apps
          </text>
          <text x="360" y="200" textAnchor="middle" fill="#5D6574" fontSize="12">
            or Functions
          </text>

          <rect x="484" y="150" width="200" height="70" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="584" y="180" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            Azure OpenAI
          </text>
          <text x="584" y="200" textAnchor="middle" fill="#5D6574" fontSize="12">
            or Foundry
          </text>

          <rect x="146" y="270" width="200" height="70" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="246" y="300" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            Azure SQL
          </text>
          <text x="246" y="320" textAnchor="middle" fill="#5D6574" fontSize="12">
            or Postgres, with audit
          </text>

          <rect x="374" y="270" width="200" height="70" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="474" y="300" textAnchor="middle" fill="#0F1B2D" fontSize="14" fontWeight="700">
            Monitor
          </text>
          <text x="474" y="320" textAnchor="middle" fill="#5D6574" fontSize="12">
            Application Insights
          </text>

          <line x1="471" y1="88" x2="471" y2="120" stroke="#6B7280" strokeWidth="2" />
          <line x1="136" y1="120" x2="584" y2="120" stroke="#6B7280" strokeWidth="2" />
          <line x1="136" y1="120" x2="136" y2="150" stroke="#6B7280" strokeWidth="2" />
          <line x1="360" y1="120" x2="360" y2="150" stroke="#6B7280" strokeWidth="2" />
          <line x1="584" y1="120" x2="584" y2="150" stroke="#6B7280" strokeWidth="2" />
          <line x1="360" y1="220" x2="360" y2="245" stroke="#6B7280" strokeWidth="2" />
          <line x1="360" y1="245" x2="246" y2="245" stroke="#6B7280" strokeWidth="2" />
          <line x1="246" y1="245" x2="246" y2="270" stroke="#6B7280" strokeWidth="2" />
          <line x1="584" y1="220" x2="584" y2="245" stroke="#6B7280" strokeWidth="2" />
          <line x1="584" y1="245" x2="474" y2="245" stroke="#6B7280" strokeWidth="2" />
          <line x1="474" y1="245" x2="474" y2="270" stroke="#6B7280" strokeWidth="2" />
        </svg>
        <svg
          className="enterprise-diagram-narrow"
          viewBox="0 0 320 980"
          role="img"
          aria-labelledby="enterprise-diagram-title-narrow enterprise-diagram-desc-narrow"
        >
          <title id="enterprise-diagram-title-narrow">
            Generic enterprise flow for the maturity assessor
          </title>
          <desc id="enterprise-diagram-desc-narrow">
            A person signs in, the app checks roles, saved records and secrets
            stay in managed services, optional AI drafts a suggestion, and a
            person approves the result. Logging sits beside the flow.
          </desc>
          <rect x="40" y="16" width="240" height="64" fill="#FFFFFF" stroke="#0F1B2D" strokeWidth="2" />
          <text x="160" y="44" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            Person
          </text>
          <text x="160" y="66" textAnchor="middle" fill="#5D6574" fontSize="15">
            Signs in
          </text>
          <line x1="160" y1="80" x2="160" y2="108" stroke="#0F1B2D" strokeWidth="2" />

          <rect x="40" y="108" width="240" height="64" fill="#FFFFFF" stroke="#0F1B2D" strokeWidth="2" />
          <text x="160" y="136" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            Entra ID
          </text>
          <text x="160" y="158" textAnchor="middle" fill="#5D6574" fontSize="15">
            Roles
          </text>
          <line x1="160" y1="172" x2="160" y2="200" stroke="#0F1B2D" strokeWidth="2" />

          <rect x="40" y="200" width="240" height="64" fill="#FFFFFF" stroke="#0F1B2D" strokeWidth="2" />
          <text x="160" y="228" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            App
          </text>
          <text x="160" y="250" textAnchor="middle" fill="#5D6574" fontSize="15">
            Assessment
          </text>
          <line x1="160" y1="264" x2="160" y2="292" stroke="#0F1B2D" strokeWidth="2" />
          <rect x="156" y="274" width="8" height="8" fill="#F5B700" />

          <rect x="40" y="292" width="240" height="64" fill="#0F1B2D" stroke="#0F1B2D" strokeWidth="2" />
          <text x="160" y="320" textAnchor="middle" fill="#F7F5F0" fontSize="18" fontWeight="700">
            Approval
          </text>
          <text x="160" y="342" textAnchor="middle" fill="#F7F5F0" fontSize="15">
            Human gate
          </text>
          <line x1="160" y1="356" x2="160" y2="392" stroke="#6B7280" strokeWidth="2" />

          <rect x="40" y="392" width="240" height="72" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="160" y="422" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            Managed Identity
          </text>
          <text x="160" y="446" textAnchor="middle" fill="#5D6574" fontSize="15">
            Key Vault secrets
          </text>
          <line x1="160" y1="464" x2="160" y2="492" stroke="#6B7280" strokeWidth="2" />

          <rect x="40" y="492" width="240" height="72" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="160" y="522" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            Logic Apps
          </text>
          <text x="160" y="546" textAnchor="middle" fill="#5D6574" fontSize="15">
            or Functions
          </text>
          <line x1="160" y1="564" x2="160" y2="592" stroke="#6B7280" strokeWidth="2" />

          <rect x="40" y="592" width="240" height="72" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="160" y="622" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            Azure OpenAI
          </text>
          <text x="160" y="646" textAnchor="middle" fill="#5D6574" fontSize="15">
            or Foundry
          </text>
          <line x1="160" y1="664" x2="160" y2="692" stroke="#6B7280" strokeWidth="2" />

          <rect x="40" y="692" width="240" height="72" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="160" y="722" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            Azure SQL
          </text>
          <text x="160" y="746" textAnchor="middle" fill="#5D6574" fontSize="15">
            or Postgres, with audit
          </text>
          <line x1="160" y1="764" x2="160" y2="792" stroke="#6B7280" strokeWidth="2" />

          <rect x="40" y="792" width="240" height="72" fill="#FFFFFF" stroke="#6B7280" strokeWidth="2" />
          <text x="160" y="822" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700">
            Monitor
          </text>
          <text x="160" y="846" textAnchor="middle" fill="#5D6574" fontSize="15">
            Application Insights
          </text>
        </svg>
        <figcaption className="muted">
          A person signs in, the app uses managed services, and a person
          approves the result. Logging records what happened.
        </figcaption>
      </figure>

      <section className="stack" aria-labelledby="pieces-heading">
        <h2 id="pieces-heading">What each piece does</h2>
        <div className="card-grid two">
          {PIECES.map((piece) => (
            <article className="card" key={piece.title}>
              <h3>{piece.title}</h3>
              <p>{piece.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="governance-heading">
        <h2 id="governance-heading">Governance notes</h2>
        <ul>
          {GOVERNANCE.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <p>
        <Link className="footer-link" href="/how-it-was-built">
          Back to How it was built
        </Link>
      </p>
    </div>
  );
}
