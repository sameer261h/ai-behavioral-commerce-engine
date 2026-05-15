import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Playfair_Display } from "next/font/google";
import "./globals.css";
import { Navbar }           from "@/components/navbar";
import { Footer }           from "@/components/footer";
import { IntentPanel }      from "@/components/intent-panel";
import { AiConcierge }      from "@/components/ai-concierge";
import { GoogleAnalytics }  from "@/components/analytics/google-analytics";
import { AnalyticsSync }    from "@/components/analytics/analytics-sync";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Maison — Premium Furniture",
  description: "Elevate your living space with timeless, handcrafted furniture.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900">
        <GoogleAnalytics />
        <AnalyticsSync />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <IntentPanel />
        <AiConcierge />
      </body>
    </html>
  );
}
