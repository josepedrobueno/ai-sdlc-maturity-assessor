import type { Metadata } from "next";

export const SITE_URL = "https://ai-sdlc-maturity-assessor.vercel.app";
export const SITE_NAME = "AI-SDLC Maturity Assessor";
export const SITE_DESCRIPTION =
  "Score an engineering team's AI adoption across six areas and get a 30/60/90-day roadmap. A portfolio demo with fictional data.";

const OG_IMAGE = {
  url: `${SITE_URL}/og.png`,
  width: 1200,
  height: 627,
  type: "image/png",
  alt: "Northbridge Retail sample results with a radar chart and a 30/60/90-day roadmap",
};

export function pageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
}: {
  title: string;
  description?: string;
  path: string;
}): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: SITE_NAME,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
