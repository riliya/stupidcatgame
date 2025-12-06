import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stupid Things to Buy",
  description: "A stupid cat game",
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
