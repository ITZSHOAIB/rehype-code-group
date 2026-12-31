import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { markdownToHtml } from "satteri";
import { unified } from "unified";
import { expect, test } from "vitest";
import { processMarkdownFile } from "../scripts/processMarkdown.js";
import rehypeCodeGroup from "../src/index.js";
import remarkPackageManagers from "../src/package-managers.js";
import remarkCodeGroup from "../src/remark.js";
import { satteriCodeGroup } from "../src/satteri.js";

const fence = (code: string) => `\`\`\`sh\n${code}\n\`\`\``;
const compact = (...labels: string[]) =>
  `::: code-group labels=[${labels.join(", ")}]\n\n${labels.map(fence).join("\n\n")}\n\n:::`;
const tab = (label: string, content: string) =>
  `::: code-tab label="${label}"\n\n${content}\n\n:::`;
const rich = (...tabs: string[]) =>
  `:::: code-group label="Outer"\n\n${tabs.join("\n\n")}\n\n::::`;

const labels = (html: string) =>
  [...html.matchAll(/role="tab"[^>]*>([^<]+)</g)].map(([, label]) => label);

test("converts a compact group inside a rich tab", async () => {
  const markdown = rich(
    tab("macOS", compact("npm", "pnpm")),
    tab("Windows", `Run one of these:\n\n${compact("yarn")}\n\nThen restart.`),
  );
  const file = await processMarkdownFile(markdown, { assets: "none" });
  const html = String(file);

  expect(file.messages).toHaveLength(0);
  expect(html.match(/role="tablist"/g)).toHaveLength(3);
  expect(labels(html)).toEqual(["macOS", "Windows", "npm", "pnpm", "yarn"]);
  expect(html).not.toContain(":::");
  expect(html).toMatch(
    /id="rcg-0-block-1">.*Run one of these:.*rehype-code-group.*Then restart\./s,
  );
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  expect(new Set(ids).size).toBe(ids.length);
});

test("converts several compact groups in one tab", async () => {
  const file = await processMarkdownFile(
    rich(tab("macOS", `${compact("npm")}\n\n${compact("pnpm")}`)),
    { assets: "none" },
  );

  expect(file.messages).toHaveLength(0);
  expect(labels(String(file))).toEqual(["macOS", "npm", "pnpm"]);
});

test("converts a nested group on Sätteri", () => {
  const { html } = markdownToHtml(
    rich(tab("macOS", compact("npm", "pnpm")), tab("Windows", "Text")),
    { hastPlugins: [satteriCodeGroup({ assets: "none" })] },
  );

  expect(labels(html)).toEqual(["macOS", "Windows", "npm", "pnpm"]);
  expect(html).not.toContain(":::");
});

test("keeps the outer group when a nested one can't be read", async () => {
  const file = await processMarkdownFile(
    rich(tab("macOS", `::: code-group\n\n${fence("npm")}\n\n:::`)),
    { assets: "none" },
  );

  expect(labels(String(file))).toEqual(["macOS"]);
  expect(file.messages.map(({ reason }) => reason)).toEqual([
    expect.stringContaining("Code group has no labels=[…]."),
  ]);
});

test.each([
  ["the first tab", `::: code-tab label="macOS"\n\n${fence("npm")}`],
  [
    "a nested group",
    `::: code-tab label="macOS"\n\n::: code-group labels=[npm]\n\n${fence("npm")}\n\n:::`,
  ],
])("reports a missing end of %s instead of merging tabs", async (_, first) => {
  const file = await processMarkdownFile(rich(first, tab("Windows", "Text")), {
    assets: "none",
  });

  expect(file.messages.map(({ reason }) => reason)).toEqual([
    'Code group tab 1 is never closed. End it with ":::" in its own paragraph.',
  ]);
});

test("doesn't read past the end of a group with an unclosed tab", async () => {
  const file = await processMarkdownFile(
    `:::: code-group\n\n::: code-tab label="macOS"\n\nText\n\n::::\n\nMore\n\n${rich(tab("Later", "Text"))}`,
    { assets: "none" },
  );

  expect(labels(String(file))).toEqual(["Later"]);
  expect(file.messages).toHaveLength(1);
});

test("converts a package-manager group inside a rich tab", async () => {
  const html = String(
    await unified()
      .use(remarkParse)
      .use(remarkPackageManagers)
      .use(remarkCodeGroup)
      .use(remarkRehype)
      .use(rehypeCodeGroup, { assets: "none" })
      .use(rehypeStringify)
      .process(rich(tab("macOS", "```sh npm2yarn\nnpm install astro\n```"))),
  );

  expect(labels(html)).toEqual(["macOS", "npm", "pnpm", "yarn", "bun"]);
  expect(html).not.toContain(":::");
});
