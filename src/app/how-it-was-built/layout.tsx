import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "How it was built · AI-SDLC Maturity Assessor",
  description:
    "How AI coding agents and human review built this fictional maturity assessment demo.",
  path: "/how-it-was-built",
});

export default function HowItWasBuiltLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
