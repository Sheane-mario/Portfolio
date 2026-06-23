import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "@/styles/globals.css";
import { getServerEnvironment } from "@/lib/env";

const environment = getServerEnvironment();

export const metadata: Metadata = {
  metadataBase: new URL(environment.CANONICAL_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Technical Portfolio",
    template: "%s — Technical Portfolio",
  },
  description:
    "Projects, writing, current study, and mathematical exploration across data science, AI/ML, and computer science.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
