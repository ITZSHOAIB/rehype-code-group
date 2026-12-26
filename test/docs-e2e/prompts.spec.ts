import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { trackErrors } from "./helpers";

const prompts = [
  { page: "getting-started", title: "Set up rehype-code-group" },
  { page: "guides/styling", title: "Match the tabs to my site" },
].map((prompt) => {
  const source = readFileSync(`docs/content/docs/${prompt.page}.mdx`, "utf8");
  const [, text] = source.match(/^```prompt[^\n]*\n([\s\S]*?)\n```$/m) ?? [];
  return { ...prompt, text };
});

// The Windows clipboard turns every line break into `\r\n`.
const clipboard = async (page: Page) =>
  (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
    "\r\n",
    "\n",
  );

for (const { page: path, title, text } of prompts) {
  test(`${path} has a prompt that copies exactly as written`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const errors = trackErrors(page);
    await page.goto(`/docs/${path}/`);

    const prompt = page.locator(".remark-prompt");
    await expect(prompt).toHaveCount(1);
    await expect(prompt).toContainText(title);

    await prompt.getByRole("button", { name: "Copy" }).click();
    await expect.poll(() => clipboard(page)).toBe(text);
    expect(errors).toEqual([]);
  });

  test(`${path} keeps its prompt as written in the Markdown exports`, async ({
    request,
  }) => {
    expect(text).toBeTruthy();
    for (const url of [`/llms.mdx/docs/${path}.md`, "/llms-full.txt"]) {
      const body = await (await request.get(url)).text();
      expect(body, url).toContain(`\n${text}\n\`\`\``);
    }
  });

  test(`${path} fits its prompt on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`/docs/${path}/`);
    await expect(page.locator(".remark-prompt")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} has an accessible prompt when it is open (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(`/docs/${path}/`);
      const prompt = page.locator(".remark-prompt");
      await prompt.locator("summary").first().click();
      await expect(prompt.getByRole("listitem").first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page })
        .include(".remark-prompt")
        .analyze();
      expect(violations).toEqual([]);
    });
  }
}

test("a prompt offers Claude, ChatGPT and a menu of the rest on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/getting-started/");
  const prompt = page.locator(".remark-prompt");
  const actions = prompt.locator(".remark-prompt-actions");
  const services = prompt.locator(".remark-prompt-service");
  const menu = prompt.locator(".remark-prompt-menu-list");

  await expect(services).toHaveText([
    /Claude/,
    /ChatGPT/,
    /Gemini/,
    /Cursor/,
    /GitHub Copilot/,
    /Microsoft Copilot/,
    /Grok/,
    /Perplexity/,
    /Le Chat/,
  ]);
  await expect(menu.locator(".remark-prompt-service")).toHaveCount(7);
  await expect(actions.locator(":scope > *").first()).toHaveText(/Copy/);

  await expect(menu).toBeHidden();
  await prompt.locator("button.remark-prompt-menu").click();
  await expect(menu.getByText("Le Chat")).toBeInViewport({ ratio: 1 });
  const { violations } = await new AxeBuilder({ page })
    .include(".remark-prompt")
    .analyze();
  expect(violations).toEqual([]);
});

test("the prompt still copies after moving between pages", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/syntax/compact-groups/");
  await page
    .locator("#nd-sidebar")
    .getByRole("link", { name: "Getting started" })
    .click();
  await page
    .locator(".remark-prompt")
    .getByRole("button", { name: "Copy" })
    .click();
  await expect.poll(() => clipboard(page)).toBe(prompts[0].text);
});
