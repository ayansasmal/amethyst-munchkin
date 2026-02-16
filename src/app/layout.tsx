/**
 * @fileoverview Root layout for Amethyst Munchkin.
 * Wraps the application with ThemeProvider and AuthSessionProvider.
 * Includes a blocking script to prevent theme flash on load.
 *
 * @module app/layout
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import AuthSessionProvider from "@/components/auth/session-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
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
 * Inline script to prevent theme flash on page load.
 * Runs synchronously before paint to apply the correct `.dark` class.
 * Reads from localStorage and falls back to system preference.
 *
 * NOTE: This uses dangerouslySetInnerHTML with a static string constant —
 * no user input is involved. This is the standard Next.js pattern for
 * blocking theme scripts and is safe from XSS.
 */
const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme-preference');
    var isDark = stored === 'dark' ||
      (!stored || stored === 'system') &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (isDark) document.documentElement.classList.add('dark');
  } catch(e) {}
})();
`;

/**
 * Root layout component.
 * Provides theme context, font variables, session context,
 * and shared Header/Footer to all pages.
 *
 * @param {object} props - Layout props
 * @param {React.ReactNode} props.children - Page content
 * @returns {JSX.Element} HTML document with providers and layout
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Safe: static string constant, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-text-primary`}
      >
        <ThemeProvider>
          <AuthSessionProvider>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </AuthSessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
