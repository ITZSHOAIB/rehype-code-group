import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

type MarkedWindow = Window & { __softNavigation?: boolean };

test("tabs work after client-side navigation", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/docs/");
  // A full page load would drop this marker.
  await page.evaluate(() => {
    (window as MarkedWindow).__softNavigation = true;
  });

  await page
    .getByRole("complementary")
    .getByRole("link", { name: "Compact groups", exact: true })
    .click();
  await expect(page).toHaveURL(/\/docs\/syntax\/compact-groups\/$/);
  await expect(page.locator("h1")).toHaveText("Compact groups");
  expect(
    await page.evaluate(() => (window as MarkedWindow).__softNavigation),
  ).toBe(true);

  const group = page.locator(".rehype-code-group[data-rcg-enhanced]").first();
  await expect(group).toBeVisible();
  const tabs = group.getByRole("tab");
  const second = tabs.nth(1);
  await second.click();
  await expect(second).toHaveAttribute("aria-selected", "true");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "false");
  const panelId = await second.getAttribute("aria-controls");
  await expect(page.locator(`[id="${panelId}"]`)).toBeVisible();
  // The sliding underline also has to find tabs on a page opened this way.
  await expect
    .poll(() =>
      group.getByRole("tablist").evaluate((list) => {
        const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
        const line = getComputedStyle(list, "::after");
        const x = new DOMMatrix(line.transform).m41;
        return Math.abs(x - (tab?.offsetLeft ?? -1)) < 1;
      }),
    )
    .toBe(true);
  expect(errors).toEqual([]);
});

test("tabs support keyboard navigation", async ({ page }) => {
  await page.goto("/docs/guides/accessibility/");
  const group = page.locator(".rehype-code-group[data-rcg-enhanced]").first();
  const tabs = group.getByRole("tab");
  const count = await tabs.count();
  expect(count).toBeGreaterThan(1);

  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(1)).toHaveAttribute("tabindex", "0");
  await expect(tabs.first()).toHaveAttribute("tabindex", "-1");

  await page.keyboard.press("End");
  await expect(tabs.nth(count - 1)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.first()).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.nth(count - 1)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(tabs.first()).toBeFocused();
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
});

test("homepage demos sync and remember the choice", async ({ page }) => {
  await page.goto("/");
  const groups = page.locator(
    '.rehype-code-group[data-rcg-sync="home-runtime"]',
  );
  await expect(groups).toHaveCount(2);
  await expect(groups.nth(1)).toHaveAttribute("data-rcg-enhanced", "");

  await groups.first().getByRole("tab", { name: "Bun" }).click();
  const synced = groups.nth(1).getByRole("tab", { name: "Bun" });
  await expect(synced).toHaveAttribute("aria-selected", "true");

  await page.reload();
  await expect(synced).toHaveAttribute("aria-selected", "true");
});

test("homepage demos have unique IDs", async ({ page }) => {
  await page.goto("/");
  const ids = await page
    .locator("[id]")
    .evaluateAll((elements) => elements.map((element) => element.id));
  expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
});

test("homepage resolves emoji shortcodes in fence labels", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("section", {
    hasText: "Name tabs in the fence",
  });
  const deploy = section.getByRole("tab", { name: "🚀 deploy.sh" });
  await deploy.click();
  await expect(deploy).toHaveAttribute("aria-selected", "true");
  await expect(section.getByRole("tablist")).not.toContainText(":rocket:");

  await section.getByRole("radio", { name: "yarn" }).check({ force: true });
  await expect(section.locator(".label-fence")).toContainText(":yarn:");
  await expect(
    section.getByRole("tab", { name: "🧶 deploy.sh" }),
  ).toHaveAttribute("aria-selected", "true");
});

test("homepage install command switches manager and copies", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const hero = page.locator(".home-hero");
  await hero.getByRole("tab", { name: "pnpm" }).click();
  const panel = hero.getByRole("tabpanel");
  await expect(panel.locator(".sr-only").first()).toHaveText(
    "pnpm add rehype-code-group",
  );
  await panel.getByRole("button", { name: "Copy command" }).click();
  await expect(panel.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "pnpm add rehype-code-group",
  );
});

test("homepage Markdown and its tabs select each other", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#how-it-works");
  await expect(section.locator("[data-rcg-enhanced]")).toBeVisible();
  const fence = (label: string) =>
    section.getByRole("button", { name: `sh [${label}]` });

  await fence("test").click();
  await expect(section.getByRole("tab", { name: "test" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await section.getByRole("tab", { name: "deploy" }).click();
  await expect(fence("deploy")).toHaveAttribute("aria-pressed", "true");
  await expect(fence("test")).toHaveAttribute("aria-pressed", "false");
});

test("homepage package field rewrites and copies every command", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const section = page.locator("#package-managers");
  await section.getByLabel("Package name").fill("@biomejs/biome");
  await expect(section.locator(".package-command code")).toHaveText([
    "npm install -D @biomejs/biome",
    "pnpm add -D @biomejs/biome",
    "yarn add -D @biomejs/biome",
    "bun add -D @biomejs/biome",
  ]);
  await section.getByRole("button", { name: /^Copy bun add/ }).click();
  await expect(
    section.getByRole("status").filter({ hasText: "Copied" }),
  ).toHaveCount(1);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "bun add -D @biomejs/biome",
  );
});

test("homepage stays dark and leaves the docs theme alone", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/getting-started/);
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("homepage keycaps move the tabs beside them", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#accessibility");
  const selected = section.locator('[role="tab"][aria-selected="true"]');
  await expect(section.locator("[data-rcg-enhanced]")).toBeVisible();

  await section.getByRole("button", { name: "Previous tab" }).click();
  await expect(selected).toHaveText("Print");
  await section.getByRole("button", { name: "Next tab" }).click();
  await expect(selected).toHaveText("Keyboard");
  await section.getByRole("button", { name: "End: last tab" }).click();
  await expect(selected).toHaveText("Print");
  await section.getByRole("button", { name: "Home: first tab" }).click();
  await expect(selected).toHaveText("Keyboard");

  await selected.focus();
  await page.keyboard.down("ArrowRight");
  await expect(selected).toHaveText("Screen readers");
  const next = section.getByRole("button", { name: "Next tab" });
  await expect(next).toHaveAttribute("data-pressed", "true");
  await page.keyboard.up("ArrowRight");
  await expect(next).not.toHaveAttribute("data-pressed");
});

test("homepage themes set the documented custom properties", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.locator("#styling");
  const tab = section.locator(".rcg-tab.active");
  await section.getByText("Cobalt").click();
  await expect(section.getByRole("radio", { name: "Cobalt" })).toBeChecked();
  await expect(tab).toHaveCSS("border-bottom-color", "rgb(96, 165, 250)");
  await expect(section.locator(".style-code")).toContainText(
    "--rcg-accent: #60a5fa;",
  );
});

test("homepage fits a phone without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("homepage demos stay whole and reachable on a small phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");

  // Sections clip their overflow, so check the demos and not only the page.
  const clipped = await page
    .locator(".home-page figure, .home-page .rcg-block")
    .evaluateAll((elements) =>
      elements
        .map((element) => element.getBoundingClientRect())
        .filter((box) => box.width > 0 && box.right > window.innerWidth)
        .map((box) => box.right),
    );
  expect(clipped).toEqual([]);

  const demo = page.locator("#accessibility");
  const last = demo.getByRole("tab", { name: "Print" });
  await expect(last).not.toBeInViewport({ ratio: 0.9 });
  await demo.getByRole("button", { name: "End: last tab" }).click();
  await expect(last).toHaveAttribute("aria-selected", "true");
  await expect(last).toBeInViewport({ ratio: 0.9 });
});

test("homepage underline sits under the selected tab", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  const list = page.locator(".hero-demo [data-glide]");
  await page.locator(".hero-demo").getByRole("tab", { name: "yarn" }).click();
  await expect
    .poll(() =>
      list.evaluate((element) => {
        const tab = element.querySelector<HTMLElement>(
          '[aria-selected="true"]',
        );
        const line = getComputedStyle(element, "::after");
        const x = new DOMMatrix(line.transform).m41;
        return (
          Math.abs(x - (tab?.offsetLeft ?? 0)) < 1 &&
          Math.abs(Number.parseFloat(line.width) - (tab?.offsetWidth ?? 0)) < 1
        );
      }),
    )
    .toBe(true);
});
