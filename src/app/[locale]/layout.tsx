import WebsiteChat from "@/components/WebsiteChat";
import type { Metadata } from "next";
import { Crimson_Text, Work_Sans, IBM_Plex_Sans_Thai } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { SITE_URL } from "@/lib/blog/types";
import "../globals.css";
import "./spa.css";

const crimsonText = Crimson_Text({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  preload: false,
  style: ["normal", "italic"],
  display: "swap",
});

const workSans = Work_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "th")) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body
        className={`${crimsonText.variable} ${workSans.variable} ${ibmPlexSansThai.variable} spa-site antialiased ${
          locale === "th" ? "font-thai" : ""
        }`}
      >
        <NextIntlClientProvider messages={messages}>
          {children}
          <WebsiteChat thai={locale === "th"} />
        <GoogleAnalytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
