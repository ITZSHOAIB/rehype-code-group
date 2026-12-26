import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { CodeGroups } from "@/components/code-groups";
import { PromptClient } from "@/components/prompt-client";
import { Provider } from "@/components/provider";
import {
  appName,
  ogImage,
  siteDescription,
  siteTitle,
  siteUrl,
} from "@/lib/shared";
import "./global.css";

const sans = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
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
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#110d0b" },
  ],
};

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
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
        <PromptClient />
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
