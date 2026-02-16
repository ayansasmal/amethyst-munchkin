/**
 * @fileoverview Root layout for Amethyst Munchkin.
 * Wraps the entire application with AuthSessionProvider for NextAuth.js
 * session access across all client components.
 *
 * @module app/layout
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import AuthSessionProvider from "@/components/auth/session-provider";
import "./globals.css";

/** Geist sans-serif font variable for CSS custom properties */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/** Geist monospace font variable for CSS custom properties */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Application metadata for SEO and browser tab */
export const metadata: Metadata = {
  title: "Amethyst Munchkin — AI Custom Greeting Cards",
  description:
    "Create custom greeting cards with AI-generated imagery. Cultural intelligence for diaspora markets — Diwali, Eid, Lunar New Year, and more.",
};

/**
 * Root layout component.
 * Provides font variables and session context to all pages.
 *
 * @param {object} props - Layout props
 * @param {React.ReactNode} props.children - Page content
 * @returns {JSX.Element} HTML document with session provider
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
