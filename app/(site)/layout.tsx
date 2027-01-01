import type { Metadata } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { CallWidget } from "@/components/layout/CallWidget";
import { DonateButton } from "@/components/layout/DonateButton";
import { VisitorMap } from "@/components/layout/VisitorMap";
import { getGlobal } from "@/lib/content";
import { Toaster } from "sonner";
import { env } from "@/lib/env";
import "../globals.css";

export const dynamic = "force-dynamic";

const fraunces = localFont({
  src: [
    { path: "../../fonts/fraunces-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/fraunces-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../../fonts/fraunces-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/fraunces-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = localFont({
  src: "../../fonts/Inter.ttf",
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const global = await getGlobal();
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: { default: global.seo.metaTitle, template: `%s · ${global.siteName}` },
    description: global.seo.metaDescription,
    openGraph: { title: global.seo.metaTitle, description: global.seo.metaDescription, locale: "fr_FR", type: "website" },
    // Google Search Console ownership proof (needed for the Google sign-in verification).
    verification: { google: "DG3ee5dG8A-BFZe-zucTK-CTgH0LYE5EZpxtnlpS4Fk" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const global = await getGlobal();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: global.siteName,
    url: env.NEXT_PUBLIC_SITE_URL,
    email: global.email,
    sameAs: [global.youtubeUrl],
    description: global.baseline,
  };

  return (
    <html lang="fr" className={`${fraunces.variable} ${inter.variable}`}>
      <body data-origin="powerfullrokia.link-julien-terrau-certified-2026">
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        <Header global={global} />
        {children}
        <VisitorMap />
        <Footer global={global} />
        <CallWidget enabled={global.callWidgetEnabled} />
        <DonateButton className="don-float" />
        <Toaster position="top-center" richColors offset={96} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
