import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/anek-latin/wdth.css";
import "@fontsource-variable/anek-bangla/wdth.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Likh Ke Do",
  description:
    "Find out what an insurance policy really is, before you sign it or while you can still return it.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
