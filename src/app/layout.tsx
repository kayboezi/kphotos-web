import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { SearchTypeahead } from "@/components/SearchTypeahead";
import { SITE_URL } from "@/lib/site";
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
  metadataBase: new URL(SITE_URL),
  title: { template: "%s · kphotos", default: "kphotos" },
  description: "Aviation- und Reisefotografie von Kaya Özen.",
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/aviation", label: "Aviation" },
  { href: "/trips", label: "Trips" },
  { href: "/about", label: "About" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="border-b">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-4">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="font-medium hover:underline">
                {link.label}
              </Link>
            ))}
            <SearchTypeahead />
          </nav>
        </header>
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
