import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sentence Sleuth | The case of the curious sentence",
  description: "A playful 11+ English practice game for sharp-eyed detectives.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="motion-safe:scroll-smooth data-[theme=dark]:[color-scheme:dark]">
      <body className="bg-[#f7f6ef] font-[Arial,Helvetica,sans-serif] text-[#263d32] antialiased [[data-theme=dark]_&]:bg-[#202124] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:bg-[linear-gradient(135deg,#f9c5d5,#ffe9ab_35%,#b5e8d0_70%,#cbbdf5)] [[data-theme=rainbow]_&]:bg-fixed">{children}</body>
    </html>
  );
}
