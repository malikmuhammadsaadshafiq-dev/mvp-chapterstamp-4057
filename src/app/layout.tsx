import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChapterStamp - AI Video Chapter Generator",
  description: "Automatically generate timestamped chapter markers for YouTube and video platforms using AI vision analysis",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg-base text-text-primary">
        {children}
      </body>
    </html>
  );
}