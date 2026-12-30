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
      <div className="video-frame">
        {ready && config.videoSrc ? (
          <video
            controls
            preload="metadata"
            poster={config.posterSrc}
            playsInline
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
      <details className="panel">
        <summary>Video transcript</summary>
        <p>{config.transcript}</p>
      </details>
    </section>
  );
}
