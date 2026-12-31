import type { Metadata } from "next";
import localFont from "next/font/local";
import { AppStateProvider } from "@/components/AppState";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SkipLink } from "@/components/SkipLink";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import "./globals.css";

const inter = localFont({
  src: [
    {
      path: "../fonts/Inter-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Inter-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = pageMetadata({
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={inter.className}>
        <AppStateProvider>
          <SkipLink />
          <Header />
          <main id="main" className="page">
            {children}
          </main>
          <Footer />
        </AppStateProvider>
      </body>
    </html>
  );
}
