"use client";

import {
  isVideoReady,
  whiteboardVideo,
  type WhiteboardVideoConfig,
} from "@/lib/video-config";

export function WhiteboardVideo({
  config = whiteboardVideo,
}: {
  config?: WhiteboardVideoConfig;
}) {
  const ready = isVideoReady(config);

  return (
    <section className="video-slot" aria-labelledby="video-heading">
      <h2 id="video-heading">Whiteboard walkthrough</h2>
      <figure className="video-figure">
        <div className="video-frame">
          {ready && config.videoSrc ? (
            <video
              controls
              playsInline
              preload="none"
              poster={config.posterSrc}
              aria-labelledby="video-heading"
              aria-describedby="video-caption"
            >
              <source src={config.videoSrc} type="video/mp4" />
              {config.captionsSrc ? (
                <track
                  kind="captions"
                  src={config.captionsSrc}
                  srcLang="en"
                  label="English"
                  default
                />
              ) : null}
            </video>
          ) : (
            // Poster is always shown, including the pending state.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={config.posterSrc} alt={config.posterAlt} />
          )}
          {!ready ? <p className="video-note">{config.comingSoonNote}</p> : null}
        </div>
        <figcaption id="video-caption" className="muted">
          A 60-second whiteboard walkthrough of the Northbridge Retail sample,
          from the 18 questions to the score, roadmap, and shareable results.
        </figcaption>
      </figure>
      <details className="panel">
        <summary>Video transcript</summary>
        <p>{config.transcript}</p>
      </details>
    </section>
  );
}
