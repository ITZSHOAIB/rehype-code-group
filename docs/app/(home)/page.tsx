import Link from "next/link";
import type { ReactNode } from "react";
import { GitHubMark } from "@/components/github-mark";
import { HomeMotion } from "@/components/home-motion";
import { IntegrationMark } from "@/components/integration-mark";
import { Keypad } from "@/components/keypad";
import { getMDXComponents } from "@/components/mdx";
import { StylePicker } from "@/components/style-picker";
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
      <Body components={getMDXComponents()} />
    </div>
  );
}

/** A full-width folder. Its tab overlaps the section above and links to it. */
function Folder({
  id,
  tab,
  color,
  position,
  title,
  intro,
  children,
}: {
  id: string;
  tab: string;
  color: "orange" | "magenta" | "paper" | "plum";
  position: 0 | 1 | 2 | 3;
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`folder folder-${color} folder-at-${position}`}
    >
      <a href={`#${id}`} className="folder-tab">
        <span>{tab}</span>
      </a>
      <div className="folder-inner">
        <header className="folder-heading">
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{intro}</p>
        </header>
        {children}
      </div>
    </section>
  );
}

const managers = [
  { name: "npm", command: "npm install -D vitest" },
  { name: "pnpm", command: "pnpm add -D vitest" },
  { name: "yarn", command: "yarn add -D vitest" },
  { name: "bun", command: "bun add -D vitest" },
];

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
        <h1>
          Code tabs, folded <br />
          into your Markdown
        </h1>
        <div className="home-hero-row">
          <p>
            Write <code>::: code-group</code> around a few code blocks. Get
            accessible tabs at build time, in any framework that runs rehype.
          </p>
          <div className="home-actions">
            <Link href="/docs/getting-started" className="home-button">
              Get started
            </Link>
            <a href={repoUrl} className="home-button home-button-quiet">
              <GitHubMark className="size-4" />
              Star on GitHub
            </a>
          </div>
        </div>
        <div className="home-hero-stage">
          <Demo file="install.mdx" className="home-hero-demo tabbed" />
          {downloads && (
            <a
              href={npmUrl}
              className="home-downloads"
              title={`Counted by npm from ${downloads.start} to ${downloads.end}`}
            >
              <strong>{downloads.downloads.toLocaleString("en")}</strong>{" "}
              <span>npm downloads in the last 30 days</span>
            </a>
          )}
        </div>
        <p className="home-license">
          <a href={`${repoUrl}/blob/main/LICENSE`}>MIT licensed</a>
        </p>
      </section>

      <Folder
        id="how-it-works"
        tab="How it works"
        color="magenta"
        position={0}
        title="Plain Markdown in, real tabs out"
        intro="Start a group, list the labels, add your code blocks, close the group. Switch a tab to see which block it came from."
      >
        <div className="open-folder linked" data-home-reveal>
          <div className="leaf">
            <div className="sheet sheet-source">
              <Demo file="compact-source.mdx" />
            </div>
            <p className="pocket">What you write</p>
          </div>
          <div className="leaf">
            <div className="sheet sheet-page">
              <h3>Installation</h3>
              <p>Add the plugin with the package manager you use:</p>
              <Demo file="compact.mdx" className="tabbed" />
              <p>Then add it to your Markdown pipeline.</p>
            </div>
            <p className="pocket">What readers get</p>
          </div>
        </div>
      </Folder>

      <Folder
        id="labels"
        tab="Labels"
        color="paper"
        position={1}
        title="Emoji and file names, built in"
        intro={
          <>
            Put the label in the fence. Five emoji shortcodes work out of the
            box, and the{" "}
            <Link href="/docs/syntax/labels-and-emoji">full emoji catalog</Link>{" "}
            is one import away.
          </>
        }
      >
        <div className="labels-layout linked" data-home-reveal>
          <Demo file="emoji.mdx" className="tabbed labels-result" />
          <div className="labels-source">
            <Demo file="emoji-source.mdx" />
          </div>
        </div>
      </Folder>

      <Folder
        id="package-managers"
        tab="Package managers"
        color="plum"
        position={2}
        title="Write npm once, cover all four"
        intro={
          <>
            Mark an npm command with <code>npm2yarn</code>. The{" "}
            <Link href="/docs/syntax/package-managers">
              package-managers plugin
            </Link>{" "}
            writes the pnpm, Yarn and Bun tabs.
          </>
        }
      >
        <div className="managers" data-home-reveal>
          <pre className="managers-source">
            <code>
              {"```sh "}
              <b>npm2yarn</b>
              {"\nnpm install -D vitest\n```"}
            </code>
          </pre>
          <ul className="managers-stack">
            {managers.map(({ name, command }) => (
              <li key={name}>
                <span className="managers-tab">
                  <span>{name}</span>
                </span>
                <code>{command}</code>
              </li>
            ))}
          </ul>
        </div>
      </Folder>

      <Folder
        id="sync"
        tab="Sync"
        color="orange"
        position={3}
        title="Pick once, everywhere"
        intro="These two groups share a sync key. Choose a runtime in one and the other follows. Reload the page and your choice is still there."
      >
        <div className="sync-pages" data-home-reveal>
          <div className="sheet sheet-page">
            <h3>Build the project</h3>
            <Demo file="synced-build.mdx" className="tabbed" />
          </div>
          <div className="sheet sheet-page">
            <h3>Run the tests</h3>
            <Demo file="synced-test.mdx" className="tabbed" />
          </div>
        </div>
      </Folder>

      <Folder
        id="accessibility"
        tab="Accessibility"
        color="paper"
        position={0}
        title="Every reader can use them"
        intro="Press the big keys, or focus a tab and use your own keyboard."
      >
        <Keypad>
          <Demo file="keyboard.mdx" className="tabbed" />
        </Keypad>
      </Folder>

      <Folder
        id="styling"
        tab="Styling"
        color="plum"
        position={1}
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
      </Folder>

      <Folder
        id="setup"
        tab="Setup"
        color="orange"
        position={2}
        title="Fits the pipeline you have"
        intro="Add one plugin to your Markdown setup, or follow the guide for your framework."
      >
        <div data-home-reveal>
          <Demo file="vertical.mdx" className="setup-demo" />
          <ul className="setup-links" aria-label="Integration guides">
            {integrations.map(({ name, mark, href }) => (
              <li key={mark}>
                <Link href={href}>
                  <IntegrationMark name={mark} />
                  <span>{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Folder>

      <Folder
        id="more"
        tab="More"
        color="paper"
        position={3}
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
      </Folder>

      <section className="home-close">
        <h2>Give your code blocks some tabs</h2>
        <Link href="/docs/getting-started" className="home-button">
          Read the setup guide
        </Link>
      </section>

      <footer className="home-footer">
        <span aria-hidden="true" className="footer-folder footer-folder-back" />
        <span aria-hidden="true" className="footer-folder footer-folder-mid" />
        <div className="footer-folder footer-folder-front">
          <svg
            viewBox="0 0 34 24"
            aria-hidden="true"
            focusable="false"
            className="footer-mark"
          >
            <path
              d="m11 4-8 8 8 8M23 4l8 8-8 8"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="footer-text">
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
          </div>
        </div>
      </footer>
    </HomeMotion>
  );
}
