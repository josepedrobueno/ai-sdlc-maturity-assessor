import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WhiteboardVideo } from "./WhiteboardVideo";
import { whiteboardVideo } from "@/lib/video-config";

describe("WhiteboardVideo", () => {
  it("shows a poster and coming-soon note when the video is pending", () => {
    render(<WhiteboardVideo config={whiteboardVideo} />);
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      whiteboardVideo.posterSrc,
    );
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
    expect(document.querySelector("video")).toBeNull();
  });

  it("uses a controlled player with poster, no autoplay, and captions when ready", () => {
    render(
      <WhiteboardVideo
        config={{
          ...whiteboardVideo,
          status: "ready",
          videoSrc: "/video/whiteboard.mp4",
          captionsSrc: "/video/whiteboard.vtt",
        }}
      />,
    );
    const video = document.querySelector("video");
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute("poster", whiteboardVideo.posterSrc);
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("preload", "metadata");
    expect(video).not.toHaveAttribute("autoplay");
    expect(document.querySelector("track")).toHaveAttribute(
      "src",
      "/video/whiteboard.vtt",
    );
  });
});
