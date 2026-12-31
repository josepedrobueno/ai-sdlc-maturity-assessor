import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Roadmap · AI-SDLC Maturity Assessor",
  description:
    "Open a deterministic 30/60/90-day roadmap and labeled ROI estimates for a fictional team.",
  path: "/roadmap",
});

export default function RoadmapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
