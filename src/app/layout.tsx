import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";

import { Preloader } from "@/components/site/preloader";
import { siteUrl } from "@/lib/content/paths";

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
    <html lang="sr" data-palette="lavanda" className={`${outfit.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-foreground">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("tp-palette")!=="krem")document.documentElement.dataset.palette="lavanda"}catch(e){}`,
          }}
        />
        <Preloader />
        {children}
      </body>
    </html>
  );
}
