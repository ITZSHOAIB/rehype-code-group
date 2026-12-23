import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { CodeGroups } from "@/components/code-groups";
import { Provider } from "@/components/provider";
import {
  appName,
  ogImage,
  siteDescription,
  siteTitle,
  siteUrl,
} from "@/lib/shared";
import "./global.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });
const display = Bricolage_Grotesque({
  axes: ["opsz", "wdth"],
  subsets: ["latin"],
  variable: "--font-bricolage",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s | ${appName}`,
  },
  description: siteDescription,
  applicationName: appName,
  authors: [{ name: "Sohab Sk", url: "https://sohab.dev" }],
  keywords: [
    "rehype",
    "rehype plugin",
    "code tabs",
    "code group",
    "markdown",
    "mdx",
    "astro",
    "satteri",
    "fumadocs",
    "accessibility",
  ],
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: appName,
    url: "/",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffaf5" },
    { media: "(prefers-color-scheme: dark)", color: "#120d0b" },
  ],
};

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="describedby"
          href={`${siteUrl}/llms.txt`}
          type="text/plain"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        {/* Loads the rehype-code-group client and stylesheet for every page. */}
        <CodeGroups />
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
