// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Lato } from "next/font/google";
import { BottomBar } from "@/components/BottomBar";

const siteUrl = "https://johntuttle.cv";
const lato = Lato({
  weight: ["300", "400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "John Tuttle — Product Designer",
    template: "%s — John Tuttle",
  },
  description:
    "Product Designer building systems, interfaces, and AI-assisted tools. Olympia, WA.",

  applicationName: "John Tuttle",
  authors: [{ name: "John Tuttle" }],
  creator: "John Tuttle",

  icons: {
    // ✅ Keep J_only.svg as favicon
    icon: [{ url: "/J_only.svg", type: "image/svg+xml" }],

    // ✅ Newly added
    apple: [{ url: "/apple-touch-icon.png" }],
  },

  openGraph: {
    type: "website",
    url: siteUrl,
    title: "John Tuttle — Product Designer",
    description:
      "Product Designer building systems, interfaces, and AI-assisted tools. Olympia, WA.",
    siteName: "John Tuttle",

    // ✅ Newly added
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "John Tuttle — Product Designer",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "John Tuttle — Product Designer",
    description:
      "Product Designer building systems, interfaces, and AI-assisted tools. Olympia, WA.",

    // ✅ Newly added
    images: ["/og.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={lato.variable}>
      <body className="app-content-fill text-neutral-100 antialiased font-sans">
        {/* pb matches BottomBar height so it reveals naturally at page end */}
        <div className="relative isolate min-h-screen app-content-fill" style={{ paddingBottom: "var(--portfolio-footer-height, 24rem)" }}>
          {/* content sits above the footer */}
          <div className="relative z-20 w-full min-h-screen app-content-fill">{children}</div>
          {/* The fixed footer remains behind content visually, but follows it in reading order. */}
          <BottomBar />
        </div>
      </body>
    </html>
  );
}
