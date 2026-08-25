import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "Dozzaa — Ad Management Platform",
  description: "Manage Meta, TikTok, Google & X ad campaigns in Naira, with Nigerian geo-targeting and Pidgin/Yoruba/Igbo/Hausa AI ad copy.",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
