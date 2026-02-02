import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wine Pairing AI",
  description: "Upload a photo of your food and get the perfect wine recommendation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
