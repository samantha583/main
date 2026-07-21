import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME, expectedCookieValue, isAuthRequired } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Contract Manager",
  description: "Store, track, and search all your contracts in one place.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const authRequired = isAuthRequired();
  const cookieStore = await cookies();
  const isLoggedIn = !authRequired || cookieStore.get(AUTH_COOKIE_NAME)?.value === expectedCookieValue();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {isLoggedIn && (
          <header className="border-b border-black/10 dark:border-white/10">
            <nav className="mx-auto max-w-6xl flex items-center gap-6 px-6 py-4">
              <Link href="/" className="font-semibold text-lg">
                📄 Contract Manager
              </Link>
              <div className="flex gap-4 text-sm">
                <Link href="/" className="hover:underline">
                  Dashboard
                </Link>
                <Link href="/contracts" className="hover:underline">
                  Contracts
                </Link>
                <Link href="/search" className="hover:underline">
                  Search
                </Link>
              </div>
              <Link
                href="/contracts/new"
                className="ml-auto rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                + New Contract
              </Link>
              {authRequired && <LogoutButton />}
            </nav>
          </header>
        )}
        <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
