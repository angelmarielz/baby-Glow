import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC, Noto_Serif_TC, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const sansTc = Noto_Sans_TC({
  variable: "--font-sans-tc",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

const serifTc = Noto_Serif_TC({
  variable: "--font-serif-tc",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "寶寶成長育兒平台 — 陪你紀錄每一個第一次",
    template: "%s · 寶寶成長",
  },
  description:
    "以單一寶寶為中心、以家庭為單位的成長紀錄與華人傳統育兒習俗（滿月、收涎、周歲、抓週）籌備工具。",
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: "寶寶成長育兒平台",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#c46b3f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="zh-Hant-TW"
      className={`${sansTc.variable} ${serifTc.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink font-sans">
        {children}
      </body>
    </html>
  );
}
