import { expect, test } from "@playwright/test";

test("homepage reveals content for keyboard focus and a reduced-motion preference", async ({
  page,
}) => {
  await page.goto("/");
  await expect
    .poll(() => page.locator("[data-motion-pending]").count())
    .toBeGreaterThan(0);
  const feature = page.locator(".home-features > li").first();
  await feature.getByRole("link").focus();
  await expect(feature).not.toHaveAttribute("data-motion-pending");
  await expect(feature.getByRole("link")).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-motion-pending]")).toHaveCount(0);
  await expect(
    page.locator(".hero-demo .rcg-block.active .roll > span").first(),
  ).toHaveCSS("animation-name", "none");
  await expect(
    page.locator("#how-it-works .rcg-block.active .line").first(),
  ).toHaveCSS("animation-name", "none");
});

test("homepage content stays visible without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("[data-motion-pending]")).toHaveCount(0);
  for (const element of await page.locator("[data-home-reveal]").all()) {
    await expect(element).toHaveCSS("opacity", "1");
  }
  await context.close();
});

test("homepage command rotates until someone uses it", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".home-hero");
  const selected = hero.locator('[role="tab"][aria-selected="true"]');
  await expect(selected).toHaveText("npm");
  await expect(selected).toHaveText("pnpm", { timeout: 6000 });
  // Rotating never takes the keyboard focus.
  await expect(page.locator("body")).toBeFocused();

  await hero.getByRole("tab", { name: "bun" }).click();
  await page.mouse.move(0, 0);
  await expect(
    hero.getByRole("button", { name: "Switch tabs automatically" }),
  ).toBeVisible();
  await page.waitForTimeout(4000);
  await expect(selected).toHaveText("bun");
});

test("homepage command waits while hovered and can be paused", async ({
  page,
}) => {
  await page.goto("/");
  const hero = page.locator(".home-hero");
  const selected = hero.locator('[role="tab"][aria-selected="true"]');
  await hero.locator(".big-command:visible").hover();
  const before = await selected.textContent();
  await page.waitForTimeout(4000);
  await expect(selected).toHaveText(before ?? "");

  await hero.getByRole("button", { name: "Pause automatic tabs" }).click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(4000);
  await expect(selected).toHaveText(before ?? "");
  await hero.getByRole("button", { name: "Switch tabs automatically" }).click();
  await page.mouse.move(0, 0);
  await expect(selected).not.toHaveText(before ?? "", { timeout: 6000 });
});

test("homepage command stays put with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.locator(".home-hero");
  await expect(hero.locator("[data-glide]")).toBeVisible();
  await expect(hero.locator(".rotator-toggle")).toBeHidden();
  await page.waitForTimeout(4000);
  await expect(hero.locator('[role="tab"][aria-selected="true"]')).toHaveText(
    "npm",
  );
});
