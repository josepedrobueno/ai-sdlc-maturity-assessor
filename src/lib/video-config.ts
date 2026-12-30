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
  status: "ready",
  posterSrc: "/video/whiteboard-poster.png",
  posterAlt:
    "Whiteboard poster showing Northbridge Retail maturity by area, with AI coding assistants as the strongest area.",
  videoSrc: "/video/whiteboard.mp4",
  captionsSrc: null,
  transcript:
    "An engineering leader at Northbridge Retail wonders, how far along is our team with AI? He answers 18 questions across six areas, from AI coding assistants to enablement and training. Each question has its own answers, from 1 Ad hoc to 5 AI-native. Northbridge Retail scores 2.4 out of 5, which places the team at Emerging. The radar chart shows AI coding assistants as the strongest area. Agents and governance share the lowest score. Fixed rules build a 30, 60, and 90-day roadmap, starting with quick wins. The return on investment estimate depends on team size: 126% for 36 engineers. He shares the results by link, with no login and no database. AI-SDLC Maturity Assessor, built by an AI coding team guided by a PM.",
  comingSoonNote: "",
};

export function isVideoReady(config: WhiteboardVideoConfig): boolean {
  return config.status === "ready" && Boolean(config.videoSrc);
}
