import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";

import { Preloader } from "@/components/site/preloader";
import { siteUrl } from "@/lib/content/paths";
import { defaultPalette, palettes } from "@/lib/palette";

import "./globals.css";

const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  variable: "--font-outfit",
});

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Telesna psihoterapija",
    template: "%s · Telesna psihoterapija",
  },
  description:
    "Praksa telesne psihoterapije u Beogradu, na Zvezdari. Upit za konsultacije ili termin.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr" data-palette="lavanda" suppressHydrationWarning className={`${outfit.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-foreground">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var p=localStorage.getItem("tp-palette");var ok=${JSON.stringify(palettes)};document.documentElement.dataset.palette=ok.indexOf(p)>=0?p:${JSON.stringify(defaultPalette)}}catch(e){}`,
          }}
        />
        <Preloader />
        {children}
      </body>
    </html>
  );
}
