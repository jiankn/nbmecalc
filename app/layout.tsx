import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { FunnelPageView } from "@/components/funnel-page-view";
import { AdSenseScript } from "@/components/ads/adsense-script";
import { AdFreeVerifier } from "@/components/ads/ad-free-verifier";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = "https://nbmecalc.com";
const defaultOgImage = "/images/feature-score-range.png";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "NBMEcalc",
  title: "NBMEcalc — Predict Your USMLE Step Score in 5 Seconds",
  description:
    "Free independent USMLE Step planning tool. Combine compatible CCSSA, UWSA, or Free 120 results into an estimate with a transparent planning range.",
  keywords: [
    "nbme calculator",
    "nbme score calculator",
    "nbme score conversion",
    "usmle step score predictor",
    "step 2 score predictor",
    "step 1 score predictor",
    "uwsa to step",
    "free 120 to step",
  ],
  authors: [{ name: "NBMEcalc team" }],
  creator: "NBMEcalc",
  publisher: "NBMEcalc",
  category: "education",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.svg",
  },
  openGraph: {
    title: "Predict Your USMLE Step Score in 5 Seconds — NBMEcalc",
    description:
      "Free, no signup. Combine compatible CCSSA, UWSA, Free 120, and AMBOSS inputs into an estimate with a transparent planning range.",
    url: "https://nbmecalc.com",
    siteName: "NBMEcalc",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: defaultOgImage,
        width: 2400,
        height: 1792,
        alt: "NBMEcalc USMLE Step score predictor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Predict Your USMLE Step Score in 5 Seconds",
    description:
      "Free, multi-source CCSSA / UWSA / Free 120 predictor with an estimated planning range.",
    images: [defaultOgImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning：免广告脚本会在 React 接管前给 <html> 加 data-ad-free 属性。
    <html lang="en" className={`${jakarta.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="referrer" content="strict-origin" />
        {/* 敏感入口使用整页导航，避免 PVUV 将上一个完整网址作为来源上报。 */}
        <script
          defer
          src="https://www.pvuv.ai/f.js"
          data-site="aUhoVYd5"
          data-api="https://in.pvuv.ai"
          data-adguard="balanced"
          data-exclude="/login,/login/*,/verify,/verify/*,/recover,/recover/*,/checkout,/checkout/*,/dashboard,/dashboard/*,/report,/report/*,/feedback,/feedback/*,/share,/share/*"
          data-spa="false"
        />
        <AdSenseScript />
      </head>
      <body className="font-sans antialiased">
        <FunnelPageView />
        <AdFreeVerifier />
        {children}
      </body>
    </html>
  );
}
