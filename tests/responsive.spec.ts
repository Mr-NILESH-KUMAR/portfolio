import { test, expect, type Locator } from "@playwright/test";

async function expectCanvasPainted(control: Locator) {
  await expect.poll(() => control.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext("2d")!;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return pixels.some(value => value !== 0);
  })).toBe(true);
}

const viewports = [
  [320, 568], [375, 667], [390, 844], [430, 932], [568, 320],
  [768, 1024], [769, 1024], [844, 390], [900, 500], [960, 540],
  [1024, 768], [1025, 768], [1366, 768], [1920, 1080],
];

for (const [width, height] of viewports) {
  test.describe(`${width} × ${height}`, () => {
    test.use({
      viewport: { width, height },
      hasTouch: width <= 1024,
      isMobile: width <= 1024,
      reducedMotion: "reduce",
    });

    test("fits the viewport and keeps navigation reachable", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("#main-nav a[href]")).toHaveCount(5);
      await page.evaluate(() => document.fonts.ready);
      const overflows = () => page.evaluate(() =>
        document.documentElement.scrollWidth > window.innerWidth
      );
      expect(await overflows()).toBe(false);
      const dock = await page.locator(".email-dock").boundingBox();
      const header = await page.locator(".site-header").boundingBox();
      if (width <= 1024) {
        expect(dock!.y + dock!.height).toBeLessThanOrEqual(header!.height);
      } else {
        expect(dock!.y).toBeGreaterThan(height - 100);
      }

      if (width <= 768) await page.getByRole("button", { name: "Open menu" }).tap();
      for (const link of await page.locator("#main-nav a").all()) {
        await expect(link).toBeInViewport({ ratio: 0.99 });
      }
      await page.locator('#main-nav a[href="#contact"]').click();
      await expect(page.locator("#contact-title")).toBeInViewport();
      await expect(page.locator(".menu-toggle")).toHaveAttribute("aria-expanded", "false");
      await page.getByRole("link", { name: "Back to top" }).click();
      await expect(page.locator("#home-title")).toBeInViewport();

      await page.getByRole("link", { name: "Explore work" }).click();
      for (const project of await page.locator(".project-row").all()) {
        await project.locator("summary").click();
        await expect(project.locator("details")).toHaveAttribute("open", "");
        await project.locator("img").evaluate((image: HTMLImageElement) => image.decode());
      }
      expect(await overflows()).toBe(false);
    });
  });
}

test.describe("touch with motion enabled", () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

  test("handles rotation, interactive canvases and skill filters", async ({ page }) => {
    await page.goto("/");
    const portrait = page.locator(".portrait");
    await portrait.locator("img").evaluate((photo: HTMLImageElement) => photo.decode());
    const portraits = await page.evaluate(() =>
      performance.getEntriesByType("resource")
        .filter(entry => entry.name.includes("/images/portrait"))
        .map(entry => new URL(entry.name).pathname)
    );
    expect(portraits).toEqual(["/images/portrait-400.webp"]);
    await page.getByRole("button", { name: "Open menu" }).tap();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator(".menu-toggle")).toHaveAttribute("aria-expanded", "false");
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator("#main-nav")).toBeHidden();
    await portrait.tap();
    await expect(portrait).toHaveAttribute("aria-pressed", "true");
    await expect(portrait.locator("img")).toHaveCSS("visibility", "hidden");
    await expectCanvasPainted(portrait);
    await portrait.tap();
    await expect(portrait.locator("img")).toHaveCSS("visibility", "visible");
    await page.getByRole("button", { name: "Pause motion" }).tap();
    await expect(page.locator(".skills-rows")).toHaveAttribute("data-paused", "true");
    await expect(page.locator(".skills-rows .skill-box").first()).toBeAttached();
    await page.getByRole("button", { name: "Languages" }).tap();
    await expect(page.locator(".skills-grid")).toContainText("Python");
    await page.getByRole("button", { name: "All", exact: true }).tap();
    await page.getByRole("button", { name: "Resume motion" }).tap();
    await expect(page.locator(".skills-rows")).toHaveAttribute("data-paused", "false");
    const plane = page.getByRole("button", { name: "Animate paper plane" });
    await plane.tap();
    await expect(plane).toHaveAttribute("aria-pressed", "true");
    await expectCanvasPainted(plane);
  });
});
