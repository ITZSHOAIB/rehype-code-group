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
    hasText: "Emoji and file names",
  });
  const deploy = section.getByRole("tab", { name: "🚀 deploy.sh" });
  await deploy.click();
  await expect(deploy).toHaveAttribute("aria-selected", "true");
  await expect(section.getByRole("tablist")).not.toContainText(":rocket:");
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
  await expect(tab).toHaveCSS("border-bottom-color", "rgb(29, 78, 216)");
  await expect(section.locator(".style-code")).toContainText(
    "--rcg-accent: #1d4ed8;",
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

test("homepage folder tabs sit on their panel, clear of its corners", async ({
  page,
}) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const loose = await page
      .locator(".tabbed .rehype-code-group")
      .evaluateAll((groups) =>
        groups.flatMap((group) => {
          const panel = group.querySelector(".rcg-block.active");
          const tab = group.querySelector(".rcg-tab");
          if (!panel || !tab) return ["missing panel or tab"];
          const edge = panel.getBoundingClientRect();
          const first = tab.getBoundingClientRect();
          const radius = Number.parseFloat(
            getComputedStyle(panel).borderTopLeftRadius,
          );
          return first.left >= edge.left + radius - 0.5 &&
            first.bottom > edge.top
            ? []
            : [`${group.textContent?.trim().slice(0, 20)}`];
        }),
      );
    expect(loose, `at ${width}px`).toEqual([]);
  }
});
