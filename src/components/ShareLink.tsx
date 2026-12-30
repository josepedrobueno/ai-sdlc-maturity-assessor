"use client";

import { useState } from "react";

export function ShareLink({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  };

  return (
    <section className="stack" aria-labelledby="share-heading">
      <h2 id="share-heading">Share these results</h2>
      <p className="muted">
        Anyone with the link can see the answers. The answers stay in the link
        and in this browser, not on a server.
      </p>
      <div className="actions">
        <button className="button" type="button" onClick={copy}>
          Copy results link
        </button>
      </div>
      {status === "copied" ? (
        <p role="status">Link copied.</p>
      ) : null}
      {status === "manual" ? (
        <div className="field">
          <label htmlFor="manual-link">
            Copy did not work automatically. Select the link and copy it.
          </label>
          <textarea
            id="manual-link"
            className="copy-fallback"
            readOnly
            rows={3}
            value={url}
          />
        </div>
      ) : null}
    </section>
  );
}
