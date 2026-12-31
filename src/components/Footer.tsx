import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="footer">
          Fictional demo data only. Scores and ROI figures are estimates from
          fixed rules, not a live model.
        </p>
        <p className="footer">
          <Link className="footer-link" href="/how-it-was-built">
            How it was built
          </Link>
        </p>
      </div>
    </footer>
  );
}
