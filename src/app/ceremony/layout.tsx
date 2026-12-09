import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Nut November award ceremony",
  description: "Slides for the Nut November 2026 award ceremony, December 8 at 16:00 UTC.",
  // A stage prop for the call, not a page for search results.
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  // The deck stays a local tool; it isn't published on the live site.
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
