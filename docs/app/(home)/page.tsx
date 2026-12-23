import Link from "next/link";
import type { ReactNode } from "react";
import { BigCommand } from "@/components/big-command";
import { GitHubMark } from "@/components/github-mark";
import { HomeMotion } from "@/components/home-motion";
import { IntegrationMark } from "@/components/integration-mark";
import { Keypad } from "@/components/keypad";
import { LabelPicker } from "@/components/label-picker";
import { LinkedSource } from "@/components/linked-source";
import { getMDXComponents } from "@/components/mdx";
import { PackageRows } from "@/components/package-rows";
import { Roll } from "@/components/roll";
import { StylePicker } from "@/components/style-picker";
import { SyncPair } from "@/components/sync-pair";
import { TabRotator } from "@/components/tab-rotator";
import { getNpmDownloads } from "@/lib/npm-stats";
import {
  appName,
  npmUrl,
  repoUrl,
  siteDescription,
  siteUrl,
} from "@/lib/shared";
import { homeDemos } from "@/lib/source";
import "./home.css";

/** Tells search engines what the project is and where its code lives. */
const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: appName,
  description: siteDescription,
  url: `${siteUrl}/`,
  image: `${siteUrl}/og-image.png`,
  codeRepository: repoUrl,
  programmingLanguage: "TypeScript",
  license: "https://opensource.org/license/mit",
  author: { "@type": "Person", name: "Sohab Sk", url: "https://sohab.dev" },
  sameAs: [npmUrl],
};

function Demo({ file, className }: { file: string; className?: string }) {
  const entry = homeDemos.get(file);
  if (!entry) throw new Error(`Missing homepage demo: content/home/${file}`);
  const Body = entry.body;
  return (
    <div className={className ? `home-demo ${className}` : "home-demo"}>
      <Body components={getMDXComponents({ BigCommand })} />
    </div>
  );
}

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="home-section">
      <header>
        <h2 id={`${id}-title`}>{title}</h2>
        <p>{intro}</p>
      </header>
      {children}
    </section>
  );
}

const integrations = [
  { name: "unified", mark: "unified", href: "/docs/integrations/unified" },
  { name: "MDX", mark: "mdx", href: "/docs/integrations/mdx" },
  { name: "Sätteri", mark: "satteri", href: "/docs/integrations/satteri" },
  { name: "Astro", mark: "astro", href: "/docs/integrations/astro" },
  {
    name: "Next.js & Fumadocs",
    mark: "nextjs",
    href: "/docs/integrations/nextjs-fumadocs",
  },
] as const;

const features = [
  {
    title: "Any content in a tab",
    body: "Rich groups hold prose, lists, images and components, not just code.",
    href: "/docs/syntax/rich-groups",
  },
  {
    title: "A choice that lasts",
    body: "Keep the selected tab in local storage or in the URL.",
    href: "/docs/syntax/sync-and-persistence",
  },
  {
    title: "Strict CSP",
    body: "Inline the assets with a nonce, link your own files, or bundle them yourself.",
    href: "/docs/guides/asset-delivery",
  },
  {
    title: "Your class names",
    body: "Add your own classes to the group, the tabs and the panels.",
    href: "/docs/guides/styling",
  },
  {
    title: "Plain HTML output",
    body: "See exactly what the plugin writes into your page.",
    href: "/docs/reference/html-output",
  },
];

export default async function HomePage() {
  const downloads = await getNpmDownloads();
  return (
    <HomeMotion>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: constant data.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <section className="home-hero">
        <div className="hero-top">
          <h1>Turn Markdown code blocks into accessible tabs</h1>
          <p>
            Write plain Markdown. The tabs are built into your page, in any
            framework that runs rehype.
          </p>
        </div>
        <TabRotator>
          <Demo file="install.mdx" className="hero-demo" />
        </TabRotator>
        <div className="hero-foot">
          <div className="hero-links">
            <Link href="/docs/getting-started">Get started</Link>
            <a href={repoUrl}>
              <GitHubMark className="size-5" />
              Star on GitHub
            </a>
            <a href={`${repoUrl}/blob/main/LICENSE`}>MIT licensed</a>
          </div>
          {downloads && (
            <a
              href={npmUrl}
              className="hero-downloads"
              title={`Counted by npm from ${downloads.start} to ${downloads.end}`}
            >
              <strong>
                <span className="sr-only">
                  {downloads.downloads.toLocaleString("en")}
                </span>
                <Roll text={downloads.downloads.toLocaleString("en")} />
              </strong>{" "}
              <span>npm downloads in the last 30 days</span>
            </a>
          )}
        </div>
      </section>

      <Section
        id="how-it-works"
        title="You write this, they tap that"
        intro="Put your code blocks in a group. Tap a block to open its tab, or a tab to find its block."
      >
        <LinkedSource>
          <Demo file="scripts.mdx" />
        </LinkedSource>
      </Section>

      <Section
        id="labels"
        title="Name tabs in the fence"
        intro={
          <>
            Five emoji shortcodes work out of the box. The{" "}
            <Link href="/docs/syntax/labels-and-emoji">full emoji catalog</Link>{" "}
            is one import away.
          </>
        }
      >
        <LabelPicker>
          <Demo file="emoji.mdx" />
        </LabelPicker>
      </Section>

      <Section
        id="package-managers"
        title="Write npm once, get all four"
        intro={
          <>
            Mark a command with <code>npm2yarn</code> and the{" "}
            <Link href="/docs/syntax/package-managers">
              package-managers plugin
            </Link>{" "}
            writes the other tabs.
          </>
        }
      >
        <PackageRows />
      </Section>

      <Section
        id="sync"
        title="Pick once, everywhere"
        intro="Groups that share a sync key change together. Reload the page and your choice is still there."
      >
        <SyncPair
          first={
            <>
              <h3>Build the project</h3>
              <Demo file="synced-build.mdx" />
            </>
          }
          second={
            <>
              <h3>Run the tests</h3>
              <Demo file="synced-test.mdx" />
            </>
          }
        />
      </Section>

      <Section
        id="accessibility"
        title="Every reader can use them"
        intro="Press these keys, or focus a tab and use your own keyboard."
      >
        <Keypad>
          <Demo file="keyboard.mdx" />
        </Keypad>
      </Section>

      <Section
        id="styling"
        title="Six CSS variables set the look"
        intro={
          <>
            The default styles stay plain so your site can take over. Every tab
            on this page is the same plugin with{" "}
            <Link href="/docs/guides/styling">custom CSS</Link>.
          </>
        }
      >
        <StylePicker>
          <Demo file="style.mdx" />
        </StylePicker>
      </Section>

      <Section
        id="setup"
        title="Fits the pipeline you have"
        intro="Add one plugin to your Markdown setup, or follow the guide for your framework."
      >
        <div data-home-reveal>
          <Demo file="vertical.mdx" className="setup-demo" />
        </div>
        <ul className="setup-links" aria-label="Integration guides">
          {integrations.map(({ name, mark, href }) => (
            <li key={mark} data-light-row>
              <Link href={href}>
                <span>{name}</span>
                <IntegrationMark name={mark} />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="more"
        title="More in the docs"
        intro="Each of these has its own page, with examples."
      >
        <ul className="home-features">
          {features.map((feature) => (
            <li key={feature.title} data-home-reveal>
              <Link href={feature.href}>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <section className="home-close">
        <h2>Give your code blocks some tabs</h2>
        <Link href="/docs/getting-started">Read the setup guide</Link>
      </section>

      <footer className="home-footer">
        <p>
          rehype-code-group is MIT licensed. Built by{" "}
          <a href="https://sohab.dev">Sohab Sk</a>.
        </p>
        <nav aria-label="Footer">
          <Link href="/docs">Docs</Link>
          <Link href="/docs/changelog">Changelog</Link>
          <a href={repoUrl}>GitHub</a>
          <a href={npmUrl}>npm</a>
          <a href="/llms.txt">llms.txt</a>
        </nav>
      </footer>
    </HomeMotion>
  );
}
