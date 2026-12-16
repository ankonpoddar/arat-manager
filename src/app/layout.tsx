import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "পাইকারি আড়ত ম্যানেজার - মেসার্স ভাই ভাই ট্রেডার্স",
  description: "Wholesale Arat Manager",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body className={`${hindSiliguri.variable} ${inter.variable} antialiased bg-slate-100`}>
        {children}
      </body>
    </html>
  );
}
