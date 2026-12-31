import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LUNARA AI — Your intelligent space",
  description: "A thoughtful AI workspace powered by your choice of Gemini or OpenAI.",
  applicationName: "LUNARA AI",
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}