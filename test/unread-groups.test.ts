import { markdownToHtml, mdxToJs } from "satteri";
import { afterEach, expect, test, vi } from "vitest";
import { processMarkdownFile } from "../scripts/processMarkdown.js";
import { satteriCodeGroup } from "../src/satteri.js";

const block = "```sh\nnpm install\n```";
const tab = `::: code-tab label="npm"\n\n${block}\n\n:::`;

afterEach(() => {
  vi.restoreAllMocks();
});

const mistakes: [name: string, markdown: string, message: string][] = [
  [
    "attributes after the labels",
    `::: code-group labels=[npm] sync=pm\n\n${block}\n\n:::`,
    'Code group can\'t have anything after labels=[…], but has "sync=pm". For other attributes, use ":::: code-group" with "::: code-tab" blocks.',
  ],
  [
    "missing labels",
    `::: code-group\n\n${block}\n\n:::`,
    "Code group has no labels=[…]. If you use the remark plugin, give every code fence a [label] instead.",
  ],
  [
    "empty labels",
    `::: code-group labels=[]\n\n${block}\n\n:::`,
    "Code group has no labels=[…]. If you use the remark plugin, give every code fence a [label] instead.",
  ],
  [
    "no space after the colons",
    `:::code-group labels=[npm]\n\n${block}\n\n:::`,
    'Code group must start with "::: code-group" or ":::: code-group", but starts with ":::code-group".',
  ],
  [
    "too many colons",
    `::::: code-group\n\n${tab}\n\n:::::`,
    'Code group must start with "::: code-group" or ":::: code-group", but starts with "::::: code-group".',
  ],
  [
    "a compact group that is never closed",
    `::: code-group labels=[npm]\n\n${block}`,
    'Code group is never closed. End it with ":::" in its own paragraph.',
  ],
  [
    "a rich group that is never closed",
    `:::: code-group\n\n${tab}`,
    'Code group is never closed. End it with "::::" in its own paragraph.',
  ],
  [
    "a rich group that is never closed, inside a quote",
    '> :::: code-group\n>\n> ::: code-tab label="npm"\n>\n> npm install\n>\n> :::',
    'Code group is never closed. End it with "::::" in its own paragraph.',
  ],
  [
    "only an opening marker, inside a list",
    "- item\n\n  :::: code-group",
    'Code group is never closed. End it with "::::" in its own paragraph.',
  ],
  [
    "something other than a code-tab",
    `:::: code-group\n\n::: tab label="npm"\n\n${block}\n\n:::\n\n::::`,
    'Code group can only contain "::: code-tab" blocks, but has "::: tab label="npm"".',
  ],
  [
    "a code block outside the tabs",
    `:::: code-group\n\n${block}\n\n::::`,
    'Code group can only contain "::: code-tab" blocks, but has a <pre> element.',
  ],
  [
    "a tab without a label",
    `:::: code-group\n\n${tab}\n\n::: code-tab value="pnpm"\n\n${block}\n\n:::\n\n::::`,
    "Code group tab 2 has no label.",
  ],
  [
    "a tab that is never closed",
    `:::: code-group\n\n::: code-tab label="npm"\n\n${block}\n\n::::`,
    'Code group tab 1 is never closed. End it with ":::" in its own paragraph.',
  ],
  [
    "no blank line after a rich marker",
    `:::: code-group sync="pm"\n${tab}\n\n::::`,
    "Code group marker must be in its own paragraph. Add a blank line after it.",
  ],
  [
    "no blank line after a compact marker",
    "::: code-group labels=[npm]\nnpm install\n:::",
    "Code group marker must be in its own paragraph. Add a blank line after it.",
  ],
  [
    "a rich group with no tabs",
    ":::: code-group\n\n::::",
    'Code group has no "::: code-tab" blocks.',
  ],
];

test.each(mistakes)("warns once about %s", async (_, markdown, message) => {
  const file = await processMarkdownFile(markdown, {});

  expect(file.messages.map(({ reason }) => reason)).toEqual([message]);
  expect(file.messages[0]).toMatchObject({
    source: "rehype-code-group",
    ruleId: "syntax",
  });
  expect(file.messages[0]?.line).toBe(
    markdown.split("\n").findIndex((line) => line.includes("code-group")) + 1,
  );
  expect(String(file)).not.toContain("tablist");
});

test.each(mistakes)("logs once on Sätteri about %s", (_, markdown, message) => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  markdownToHtml(markdown, { hastPlugins: [satteriCodeGroup()] });

  expect(warn.mock.calls).toEqual([[`rehype-code-group: ${message}`]]);
});

test("explains that rich groups don't work inside MDX components", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  mdxToJs(`<Box>\n\n:::: code-group\n\n${tab}\n\n::::\n\n</Box>`, {
    hastPlugins: [satteriCodeGroup()],
  });

  expect(warn.mock.calls).toEqual([
    [
      'rehype-code-group: Code group with "::::" can\'t be inside an MDX component or another group. Move it out, or use "::: code-group" in the component.',
    ],
  ]);
});

test("reports a rich group inside another rich group", async () => {
  const file = await processMarkdownFile(
    `:::: code-group\n\n::: code-tab label="outer"\n\n:::: code-group\n\n${tab}\n\n::::\n\n:::\n\n::::`,
    {},
  );

  expect(file.messages.map(({ reason }) => reason)).toEqual([
    'Code group with "::::" can\'t be inside an MDX component or another group. Move it out, or use "::: code-group" in the component.',
  ]);
});

test("follows the diagnostics option", async () => {
  const markdown = `::: code-group\n\n${block}\n\n:::`;

  await expect(
    processMarkdownFile(markdown, { diagnostics: "error" }),
  ).rejects.toThrow("Code group has no labels=[…].");
  const file = await processMarkdownFile(markdown, { diagnostics: "silent" });
  expect(file.messages).toHaveLength(0);
});

test("reports each unread group and still converts the others", async () => {
  const file = await processMarkdownFile(
    `::: code-group\n\n${block}\n\n:::\n\n::: code-group labels=[npm]\n\n${block}\n\n:::\n\n:::: code-group\n\n::::`,
    {},
  );

  expect(file.messages).toHaveLength(2);
  expect(String(file).match(/role="tablist"/g)).toHaveLength(1);
});

test("doesn't repeat a panel-count warning", async () => {
  const file = await processMarkdownFile(
    `::: code-group labels=[npm, pnpm]\n\n${block}\n\n:::`,
    {},
  );

  expect(file.messages.map(({ ruleId }) => ruleId)).toEqual(["panel-count"]);
});

test.each([
  ["inline code", "`::: code-group` opens a group."],
  ["text before the marker", "Write ::: code-group to open a group."],
  ["a code block", "```md\n::: code-group\n```"],
  ["another directive", "::: code-groups\n\ntext\n\n:::"],
  ["other containers", "::: note\n\ntext\n\n:::"],
])("stays quiet about %s", async (_, markdown) => {
  const file = await processMarkdownFile(markdown, {});

  expect(file.messages).toHaveLength(0);
});
