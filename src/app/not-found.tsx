import Link from "next/link";

export default function NotFound() {
  return (
    <div className="stack">
      <h1>Page not found</h1>
      <p className="lede">That page is not part of this demo.</p>
      <div className="actions">
        <Link className="button" href="/">
          Back to home
        </Link>
      </div>
    </div>
  );
}
