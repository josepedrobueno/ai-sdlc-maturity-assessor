import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Results · AI-SDLC Maturity Assessor",
  description:
    "See overall and per-area maturity for a fictional engineering team, including the Northbridge Retail sample.",
  path: "/results",
});

export default function ResultsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
