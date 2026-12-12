import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai, Outfit } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import { PhoneShell } from "@/components/ui/PhoneShell";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const notoThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  variable: "--font-thai",
});

export const metadata: Metadata = {
  title: "Tiwder",
  description: "Swipe to match with tutors",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th">
      <body
        className={`${outfit.variable} ${notoThai.variable} font-[var(--font-thai),var(--font-outfit),sans-serif] antialiased`}
      >
        <Suspense>
          <ConvexAuthNextjsServerProvider>
            <PhoneShell>{children}</PhoneShell>
          </ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}
