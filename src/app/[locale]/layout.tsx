import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/analytics";
import { AttributionCapture } from "@/components/attribution-capture";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { MobileDiagnosticCta } from "@/components/mobile-diagnostic-cta";
import { isLocale, locales, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  applicationName: siteConfig.brandName,
  title: {
    default: siteConfig.brandName,
    template: `%s | ${siteConfig.brandName}`
  },
  formatDetection: { email: false, address: false, telephone: false },
  icons: { icon: "/icon.svg" },
  openGraph: { type: "website", siteName: siteConfig.brandName, locale: "ru_KZ" },
  twitter: { card: "summary_large_image" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f2e8",
  colorScheme: "light"
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;

  return (
    <html lang={locale}>
      <body>
        <a className="skip-link" href="#main">{locale === "ru" ? "Перейти к содержанию" : "Мазмұнға өту"}</a>
        <SiteHeader locale={locale} />
        <main id="main">{children}</main>
        <SiteFooter locale={locale} />
        <MobileDiagnosticCta locale={locale} />
        <AttributionCapture />
        <Analytics />
      </body>
    </html>
  );
}
