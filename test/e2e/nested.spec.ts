import { expect, type Page, test } from "@playwright/test";

const group = (
  id: string,
  tabs: [value: string, content: string][],
  attributes = "",
) => `<div class="rehype-code-group" id="${id}" ${attributes}>
  <div class="rcg-tab-container" role="tablist" aria-label="${id}">${tabs
    .map(
      ([value], index) =>
        `<button type="button" class="rcg-tab${index ? "" : " active"}" role="tab" aria-selected="${!index}" aria-controls="${id}-block-${index}" data-rcg-value="${value}" id="${id}-tab-${index}">${value}</button>`,
    )
    .join("")}</div>${tabs
    .map(
      ([value, content], index) =>
        `<div class="rcg-block${index ? "" : " active"}" role="tabpanel" aria-labelledby="${id}-tab-${index}" data-rcg-label="${value}" id="${id}-block-${index}">${content}</div>`,
    )
    .join("")}</div>`;

const inner = (id: string) =>
  group(id, [
    ["npm", "<pre>npm install</pre>"],
    ["yarn", "<pre>yarn add</pre>"],
  ]);

const addNestedGroup = async (page: Page, attributes = "") => {
  await page.goto("/");
  await page.evaluate(
    (html) => document.body.insertAdjacentHTML("beforeend", html),
    group(
      "outer",
      [
        ["macOS", inner("mac")],
        ["Windows", inner("win")],
      ],
      attributes,
    ),
  );
  await expect(page.locator("#win")).toHaveAttribute("data-rcg-enhanced", "");
};

test("switches nested and outer groups independently", async ({ page }) => {
  await addNestedGroup(page);
  await expect(page.locator("#outer-block-0")).toBeVisible();
  await expect(page.locator("#mac-block-0")).toBeVisible();
  await expect(page.locator("#mac-block-1")).toBeHidden();
  await expect(page.locator("#outer-block-1")).toBeHidden();

  await page.locator("#mac-tab-1").click();
  await expect(page.locator("#mac-block-1")).toBeVisible();
  await expect(page.locator("#mac-block-0")).toBeHidden();
  await expect(page.locator("#outer-tab-0")).toHaveAttribute(
    "aria-selected",
    "true",
  );

  await page.locator("#outer-tab-1").click();
  await expect(page.locator("#win-block-0")).toBeVisible();
  await expect(page.locator("#mac")).toBeHidden();

  await page.locator("#outer-tab-0").click();
  await expect(page.locator("#mac-block-1")).toBeVisible();
});

test("keeps the arrow keys within one group", async ({ page }) => {
  await addNestedGroup(page);

  await page.locator("#outer-tab-1").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#outer-tab-0")).toBeFocused();

  await page.locator("#mac-tab-1").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#mac-tab-0")).toBeFocused();
  await expect(page.locator("#outer-block-0")).toBeVisible();
});

test("syncs a group without touching the ones nested in it", async ({
  page,
}) => {
  await addNestedGroup(page, 'data-rcg-sync="package-manager"');
  await page.locator("#mac-tab-1").click();
  await page
    .locator("#primary-group")
    .getByRole("tab", { name: "pnpm" })
    .click();
  await page
    .locator("#primary-group")
    .getByRole("tab", { exact: true, name: "npm" })
    .click();

  await expect(page.locator("#outer-tab-0")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator("#mac-block-1")).toBeVisible();
});

test("doesn't stack a nested group's tabs in a vertical group", async ({
  page,
}) => {
  await addNestedGroup(page, 'data-rcg-orientation="vertical"');

  const direction = (selector: string) =>
    page
      .locator(selector)
      .evaluate((element) => getComputedStyle(element).flexDirection);
  expect(await direction("#outer > .rcg-tab-container")).toBe("column");
  expect(await direction("#mac > .rcg-tab-container")).toBe("row");
});
