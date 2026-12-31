import Link from "next/link";

export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/">
          AI-SDLC Assessor
        </Link>
        <nav className="nav" aria-label="Primary">
          <Link href="/assess">Assess</Link>
          <Link href="/how-it-was-built" aria-label="How it was built">
            Built
          </Link>
          <Link href="/enterprise">Enterprise</Link>
        </nav>
      </div>
    </header>
  );
}
