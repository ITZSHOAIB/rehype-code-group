import { expect, test } from "@playwright/test";
import { toPath, trackErrors } from "./helpers";

test("every page in the sitemap loads without errors", async ({
  browser,
  request,
}) => {
  test.slow();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
    toPath(match[1]),
  );
  expect(paths).toContain("/");
  expect(paths).toContain("/docs/getting-started/");
  expect(paths.length).toBeGreaterThan(20);

  for (const path of paths) {
    const page = await browser.newPage();
    const errors = trackErrors(page);
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("h1").first(), path).toBeVisible();

    // Every group marker was turned into tabs: none is left as a paragraph.
    const leftovers = await page
      .locator("p")
      .filter({ hasText: /^\s*:{3,4}(\s|$)/ })
      .count();
    expect(leftovers, `unconverted group on ${path}`).toBe(0);

    expect(errors, path).toEqual([]);
    await page.close();
  }
});

test("unknown paths get the 404 page", async ({ page }) => {
  const response = await page.goto("/docs/no-such-page/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This tab is empty",
  );
});

test("pages declare canonical URLs and social images", async ({ page }) => {
  await page.goto("/docs/syntax/rich-groups/");
  await expect(page).toHaveTitle("Rich groups | rehype-code-group");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://rehype-code-group.sohab.dev/docs/syntax/rich-groups/",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://rehype-code-group.sohab.dev/og-image.png",
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
});

test("homepage has a descriptive share card and structured data", async ({
  page,
  request,
}) => {
  await page.goto("/");
  for (const property of ["og:title", "twitter:title"])
    await expect(
      page.locator(`meta[property="${property}"], meta[name="${property}"]`),
    ).toHaveAttribute(
      "content",
      "rehype-code-group: accessible code tabs for rehype",
    );
  for (const property of ["og:image:alt", "twitter:image:alt"])
    await expect(
      page.locator(`meta[property="${property}"], meta[name="${property}"]`),
    ).toHaveAttribute(
      "content",
      /Turn Markdown code blocks into accessible tabs/,
    );

  // The PNG header holds the real size, which must match the declared one.
  const image = await (await request.get("/og-image.png")).body();
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
    "content",
    String(image.readUInt32BE(16)),
  );
  await expect(
    page.locator('meta[property="og:image:height"]'),
  ).toHaveAttribute("content", String(image.readUInt32BE(20)));

  const json = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(json ?? "")).toMatchObject({
    "@type": "SoftwareSourceCode",
    name: "rehype-code-group",
    codeRepository: "https://github.com/ITZSHOAIB/rehype-code-group",
  });
});

test("hero offers distinct getting-started and GitHub actions", async ({
  page,
}) => {
  const npmRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).hostname === "api.npmjs.org")
      npmRequests.push(request.url());
  });
  await page.goto("/");
  const hero = page.locator(".home-hero");
  await expect(
    hero.getByRole("link", { name: "Get started", exact: true }),
  ).toHaveAttribute("href", "/docs/getting-started/");
  await expect(
    hero.getByRole("link", { name: "Star on GitHub", exact: true }),
  ).toHaveAttribute("href", "https://github.com/ITZSHOAIB/rehype-code-group");
  await expect(
    hero.getByRole("link", { name: "Read the docs", exact: true }),
  ).toHaveCount(0);
  await expect(
    hero.getByRole("link", { name: "MIT licensed", exact: true }),
  ).toBeVisible();
  expect(npmRequests).toEqual([]);
});
