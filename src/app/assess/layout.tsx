import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Assessment · AI-SDLC Maturity Assessor",
  description:
    "Answer 18 questions about AI coding assistants, review, agents, governance, metrics, and enablement.",
  path: "/assess",
});

export default function AssessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
