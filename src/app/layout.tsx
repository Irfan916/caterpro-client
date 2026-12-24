import type { Metadata } from "next";
import { Caveat, DM_Serif_Display, Work_Sans } from "next/font/google";
import AssistantWidget from "@/components/ai/AssistantWidget";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import Providers from "@/components/providers/Providers";
import "./globals.css";

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-work-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CaterPro | Biye, birthday, or office lunch — we cook, you take the credit",
    template: "%s | CaterPro",
  },
  description:
    "Book trusted catering partners across Bangladesh at a fixed price per person. Wedding, corporate, birthday and family menus — and you pay only after your event is done.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="caterpro"
      className={`${dmSerif.variable} ${workSans.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen font-sans text-base-content antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <AssistantWidget />
        </Providers>
      </body>
    </html>
  );
}
