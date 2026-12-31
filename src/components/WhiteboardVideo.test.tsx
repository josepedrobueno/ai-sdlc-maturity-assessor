import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WhiteboardVideo } from "./WhiteboardVideo";
import { whiteboardVideo } from "@/lib/video-config";

describe("WhiteboardVideo", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows a poster and coming-soon note when the video is pending", () => {
    render(
      <WhiteboardVideo
        config={{
          ...whiteboardVideo,
          status: "pending",
          videoSrc: null,
          posterSrc: "/video/whiteboard-poster.png",
          comingSoonNote: "The whiteboard video is coming soon.",
        }}
      />,
    );
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "/video/whiteboard-poster.png",
    );
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
    expect(document.querySelector("video")).toBeNull();
  });

  it("embeds the approved video with poster, controls, and no autoplay", () => {
    render(<WhiteboardVideo />);
    const video = document.querySelector("video");
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute("poster", "/video/whiteboard-poster.png");
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("preload", "none");
    expect(video).not.toHaveAttribute("autoplay");
    expect(document.querySelector("source")).toHaveAttribute(
      "src",
      "/video/whiteboard.mp4",
    );
    expect(screen.getByText(/60-second whiteboard walkthrough/i)).toBeInTheDocument();
  });
});
