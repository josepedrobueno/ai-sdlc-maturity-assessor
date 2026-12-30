export interface WhiteboardVideoConfig {
  status: "pending" | "ready";
  posterSrc: string;
  posterAlt: string;
  videoSrc: string | null;
  captionsSrc: string | null;
  transcript: string;
  comingSoonNote: string;
}

export const whiteboardVideo: WhiteboardVideoConfig = {
  status: "pending",
  posterSrc: "/video/whiteboard-poster.svg",
  posterAlt:
    "Placeholder poster for a forthcoming whiteboard video about how this demo was built.",
  videoSrc: null,
  captionsSrc: null,
  transcript:
    "The whiteboard video is not in the repository yet. When it is added, this transcript will match the spoken explanation of the assessment, the deterministic scoring rules, and the human review of the build.",
  comingSoonNote:
    "The 60-second whiteboard video is coming soon. The poster is shown until the video file is added.",
};

export function isVideoReady(config: WhiteboardVideoConfig): boolean {
  return config.status === "ready" && Boolean(config.videoSrc);
}
