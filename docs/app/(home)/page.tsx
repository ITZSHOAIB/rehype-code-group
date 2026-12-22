import Link from "next/link";
import type { ReactNode } from "react";
import { GitHubMark } from "@/components/github-mark";
import { HomeMotion } from "@/components/home-motion";
import { IntegrationHub } from "@/components/integration-hub";
import { Logo } from "@/components/logo";
import { getMDXComponents } from "@/components/mdx";
import { getNpmDownloads } from "@/lib/npm-stats";
import { npmUrl, repoUrl } from "@/lib/shared";
import { homeDemos } from "@/lib/source";

function Demo({
  file,
  className,
  reveal,
}: {
  file: string;
  className?: string;
  reveal?: boolean;
}) {
  const entry = homeDemos.get(file);
  if (!entry) throw new Error(`Missing homepage demo: content/home/${file}`);
  const Body = entry.body;
  return (
    <div
      data-home-reveal={reveal || undefined}
      className={className ? `home-demo ${className}` : "home-demo"}
    >
      <Body components={getMDXComponents()} />
    </div>
  );
}

/**
 * Markdown on the left, and on the right the rendered group set inside a
 * small page, so the result reads in context.
 */
function SourceAndResult({
  source,
  result,
  path,
  title,
  intro,
  outro,
}: {
  source: string;
  result: string;
  path: string;
  title: string;
  intro: ReactNode;
  outro: ReactNode;
}) {
  return (
    <div className="compare-card" data-home-reveal>
      <div className="compare-pane compare-source">
        <p className="compare-label">
          <span>Markdown</span>
          <span className="truncate">{path}</span>
        </p>
        <Demo file={source} />
      </div>
      <span aria-hidden="true" className="compare-arrow">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          focusable="false"
          aria-hidden="true"
        >
          <path
            d="M4 12h16m-6-6 6 6-6 6"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="compare-pane compare-preview">
        <p className="compare-label">
          <span>Rendered</span>
          <span className="compare-dots" />
        </p>
        <div className="compare-page">
          <p className="font-display text-xl font-semibold tracking-tight">
            {title}
          </p>
          <p className="text-sm text-fd-muted-foreground">{intro}</p>
          <Demo file={result} />
          <p className="text-sm text-fd-muted-foreground">{outro}</p>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center" data-home-reveal>
      <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-fd-primary">
        {eyebrow}
      </p>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-fd-muted-foreground text-pretty">{children}</p>
    </div>
  );
}

const features: { title: string; body: ReactNode; href: string }[] = [
  {
    title: "Built at compile time",
    body: "Tabs are real HTML from your Markdown. Without JavaScript, every panel stays readable.",
    href: "/docs",
  },
  {
    title: "Accessible by default",
    body: "WAI-ARIA tabs with roving focus, arrow keys, Home and End, in either orientation.",
    href: "/docs/guides/accessibility",
  },
  {
    title: "Synced and remembered",
    body: "Groups that share a sync key switch together, and can remember the choice in storage or the URL.",
    href: "/docs/syntax/sync-and-persistence",
  },
  {
    title: "npm to every manager",
    body: "Write one npm command, get npm, pnpm, Yarn and Bun tabs.",
    href: "/docs/syntax/package-managers",
  },
  {
    title: "CSP-friendly assets",
    body: "Inline with a nonce, external files, or none at all when you bundle the client yourself.",
    href: "/docs/guides/asset-delivery",
  },
  {
    title: "Any content in a tab",
    body: "Rich groups hold prose, lists, images and components, not just code.",
    href: "/docs/syntax/rich-groups",
  },
];

export default async function HomePage() {
  const downloads = await getNpmDownloads();
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));
  const downloadCount = downloads
    ? new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(downloads.downloads)
    : null;
  return (
    <HomeMotion>
      <div
        aria-hidden="true"
        className="home-grid-backdrop pointer-events-none absolute inset-x-0 top-0 h-[44rem]"
      />
      <div
        aria-hidden="true"
        className="home-glow pointer-events-none absolute inset-x-0 top-0 h-[44rem]"
      />

      {/* Hero */}
      <section className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-16 pb-20 sm:pt-24 home-hero lg:grid-cols-[1.05fr_1fr]">
        <div className="home-hero-copy">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border bg-fd-card/70 px-3 py-1 font-mono text-xs text-fd-muted-foreground backdrop-blur">
            <Logo className="size-4" />a rehype plugin
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl">
            Code tabs, folded into your{" "}
            <span className="text-fd-primary">Markdown</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-fd-muted-foreground text-pretty">
            Write{" "}
            <code className="font-mono text-fd-foreground">::: code-group</code>{" "}
            around a few code blocks. Get accessible, keyboard-friendly tabs at
            build time, in any framework that runs rehype.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/docs/getting-started"
              className="home-cta inline-flex items-center rounded-full bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/85"
            >
              Get started
            </Link>
            <a
              href={repoUrl}
              className="home-cta inline-flex items-center gap-2 rounded-full border bg-fd-card px-5 py-2.5 text-sm font-medium transition-colors hover:bg-fd-accent"
            >
              <GitHubMark className="size-4" />
              Star on GitHub
            </a>
          </div>
          <div className="home-credibility mt-5 text-xs leading-relaxed text-fd-muted-foreground">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {downloads && (
                <>
                  <a
                    href={npmUrl}
                    className="hover:text-fd-foreground underline-offset-4 hover:underline"
                    title={`${downloads.downloads.toLocaleString("en")} downloads from ${downloads.start} to ${downloads.end}`}
                  >
                    <span className="font-medium text-fd-foreground">
                      {downloadCount}
                    </span>{" "}
                    npm downloads / 30 days
                  </a>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <a
                href={`${repoUrl}/blob/main/LICENSE`}
                className="hover:text-fd-foreground underline-offset-4 hover:underline"
              >
                MIT licensed
              </a>
            </p>
            {downloads && (
              <p className="mt-1 text-[0.6875rem]">
                Reporting period:{" "}
                <time dateTime={downloads.start}>
                  {formatDate(downloads.start)}
                </time>{" "}
                –{" "}
                <time dateTime={downloads.end}>
                  {formatDate(downloads.end)}
                </time>
              </p>
            )}
          </div>
        </div>
        <div className="folder-card home-hero-demo">
          <Demo file="install.mdx" />
        </div>
      </section>

      {/* Integrations */}
      <section className="relative mx-auto w-full max-w-6xl px-6 pb-10 pt-2">
        <h2 className="mb-6 text-center font-mono text-xs font-medium uppercase tracking-[0.16em] text-fd-muted-foreground">
          Works with your stack
        </h2>
        <IntegrationHub />
      </section>

      {/* Source and result */}
      <section className="relative mx-auto w-full max-w-6xl px-6 py-16">
        <SectionHeading
          eyebrow="How it works"
          title="Plain Markdown in, real tabs out"
        >
          A compact group is a start marker with labels, your code blocks, and a
          closing marker. Nothing else to learn.
        </SectionHeading>
        <SourceAndResult
          source="compact-source.mdx"
          result="compact.mdx"
          path="docs/install.md"
          title="Installation"
          intro="Add the plugin with the package manager you use:"
          outro="Readers see one command at a time and switch with a click or the arrow keys."
        />
      </section>

      {/* Labels */}
      <section className="relative mx-auto w-full max-w-6xl px-6 py-16">
        <SectionHeading eyebrow="Labels" title="Emoji and file names, built in">
          Put a label in the fence meta, with an optional shortcode. Five common
          shortcodes work out of the box; the{" "}
          <Link
            href="/docs/syntax/labels-and-emoji/"
            className="font-medium text-fd-foreground underline underline-offset-4"
          >
            full emoji catalog
          </Link>{" "}
          is one import away.
        </SectionHeading>
        <SourceAndResult
          source="emoji-source.mdx"
          result="emoji.mdx"
          path="docs/project.md"
          title="Project files"
          intro="Every project in this guide starts with these three files:"
          outro={
            <>
              Shortcodes like <code className="font-mono">:rocket:</code> become
              emoji; the rest of the label stays as written.
            </>
          }
        />
      </section>

      {/* Sync */}
      <section className="relative mx-auto w-full max-w-6xl px-6 py-16">
        <SectionHeading
          eyebrow="Sync and persist"
          title="Pick once, everywhere"
        >
          These two groups share a sync key. Choose a runtime in either one and
          both follow. Reload the page and your choice is still there.
        </SectionHeading>
        <Demo file="synced.mdx" className="grid gap-6 lg:grid-cols-2" reveal />
        <p className="mt-6 text-center text-sm text-fd-muted-foreground">
          Keyboard: focus a tab, then use <kbd className="key">←</kbd>{" "}
          <kbd className="key">→</kbd> <kbd className="key">Home</kbd>{" "}
          <kbd className="key">End</kbd>.
        </p>
      </section>

      {/* Vertical */}
      <section className="relative mx-auto w-full max-w-6xl px-6 py-16">
        <SectionHeading
          eyebrow="Rich groups"
          title="Tabs for whatever you put in them"
        >
          Rich groups take attributes for a default tab, sync, persistence and a
          vertical layout. Each tab can hold any Markdown.
        </SectionHeading>
        <div className="mx-auto max-w-4xl" data-home-reveal>
          <Demo file="vertical.mdx" />
        </div>
      </section>

      {/* Features */}
      <section className="relative mx-auto w-full max-w-6xl px-6 py-16">
        <SectionHeading
          eyebrow="Features"
          title="Small plugin, careful details"
        >
          Everything is generated as static HTML, then enhanced by a small
          client script.
        </SectionHeading>
        <ul className="home-features grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title} data-home-reveal>
              <Link
                href={feature.href}
                className="group block h-full rounded-2xl border bg-fd-card p-6 transition-colors hover:border-fd-primary/50"
              >
                <h3 className="font-display text-lg font-semibold tracking-tight group-hover:text-fd-primary">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-fd-muted-foreground">
                  {feature.body}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-auto border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <Logo className="size-5" />
            <span>
              rehype-code-group, MIT licensed. Built by{" "}
              <a
                href="https://sohab.dev"
                className="underline underline-offset-4 hover:text-fd-foreground"
              >
                Sohab Sk
              </a>
              .
            </span>
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <a href="/llms.txt" className="hover:text-fd-foreground">
              llms.txt
            </a>
            <Link href="/docs" className="hover:text-fd-foreground">
              Docs
            </Link>
            <Link href="/docs/changelog" className="hover:text-fd-foreground">
              Changelog
            </Link>
            <a href={repoUrl} className="hover:text-fd-foreground">
              GitHub
            </a>
            <a href={npmUrl} className="hover:text-fd-foreground">
              npm
            </a>
          </nav>
        </div>
      </footer>
    </HomeMotion>
  );
}
