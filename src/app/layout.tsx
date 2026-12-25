import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/anek-latin/wdth.css";
import "@fontsource-variable/anek-bangla/wdth.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Likh Ke Do",
  description: "Check what the insurance agent said against the policy.",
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
