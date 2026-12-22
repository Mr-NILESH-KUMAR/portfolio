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

    test("fits the viewport and keeps navigation reachable", async ({ page }, info) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", info.project.name);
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
      if (info.project.name === "light") {
        await expect(page.locator(".email-dock")).toHaveCSS("position", "relative");
        await expect(page.locator(".theme-toggle")).toBeInViewport();
      }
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

  test("handles rotation, interactive canvases and skill filters", async ({ page }, info) => {
    await page.goto("/");
    const portrait = page.locator(".portrait");
    await portrait.locator("img").evaluate((photo: HTMLImageElement) => photo.decode());
    const portraits = await page.evaluate(() =>
      performance.getEntriesByType("resource")
        .filter(entry => entry.name.includes("/images/portrait"))
        .map(entry => new URL(entry.name).pathname)
    );
    const name = info.project.name === "light" ? "portrait-light" : "portrait";
    expect(portraits).toEqual([`/images/${name}-400.webp`]);
    await page.getByRole("button", { name: "Open menu" }).tap();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator(".menu-toggle")).toHaveAttribute("aria-expanded", "false");
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator("#main-nav")).toBeHidden();
    await portrait.tap();
    await expect(portrait).toHaveAttribute("aria-pressed", "true");
    await expect(portrait.locator("img")).toHaveCSS("visibility", "hidden");
    if (info.project.name === "light") {
      await expect(portrait.locator(".portrait-backdrop")).toHaveCSS("opacity", "0");
    }
    await expectCanvasPainted(portrait);
    await portrait.tap();
    await expect(portrait.locator("img")).toHaveCSS("visibility", "visible");
    if (info.project.name === "light") {
      await expect(portrait.locator(".portrait-backdrop")).toHaveCSS("opacity", "1");
    }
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

test("decodes the shirt more densely than the jacket and keeps the flight grid green", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const portrait = page.locator(".portrait");
  await portrait.hover();
  await expect(portrait.locator("img")).toHaveCSS("visibility", "hidden");
  const density = await portrait.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas;
    const ctx = canvas.getContext("2d")!;
    function ink(x: number) {
      const data = ctx.getImageData(x * width, 0.86 * height, 0.08 * width, 0.1 * height).data;
      let total = 0;
      for (let i = 3; i < data.length; i += 4) total += data[i];
      return total;
    }
    return { shirt: ink(0.46), jacket: ink(0.24) };
  });
  expect(density.shirt).toBeGreaterThan(2 * density.jacket);
  await page.mouse.move(1, 1);
  await expect(portrait.locator("img")).toHaveCSS("visibility", "visible");

  const plane = page.locator(".pixel-flight");
  await plane.hover();
  const grid = plane.locator("canvas");
  await expect(grid).toHaveCSS("filter", "none");
  await expect.poll(() => grid.evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas;
    const pixels = canvas.getContext("2d")!.getImageData(width * 0.65, height * 0.6, 100, 100).data;
    let green = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i+1] > pixels[i] + 15 && pixels[i+1] > pixels[i+2] + 10) green++;
    }
    return green;
  })).toBeGreaterThan(500);
});

test("switching themes retains links, open details and the saved choice", async ({ page }, info) => {
  const next = info.project.name === "dark" ? "light" : "dark";
  await page.goto("/");
  await expect(page.locator("#main-nav a[href]")).toHaveCount(5);
  const links = () => page.locator("a[href]").evaluateAll(nodes =>
    nodes.map(a => a.getAttribute("href"))
  );
  const original = await links();
  const details = page.locator("details").first();
  await details.locator("summary").click();
  const toggle = page.getByRole("button", { name: `Switch to ${next} mode` });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", next);
  await expect(details).toHaveAttribute("open", "");
  expect(await links()).toEqual(original);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", next);
  await expect(page.locator(".portrait img")).toHaveAttribute(
    "src", next === "light" ? /portrait-light\.webp$/ : /portrait\.webp$/
  );
  const resume = await page.locator(".resume-link").getAttribute("href");
  expect(await page.locator(".journey-footer a").getAttribute("href")).toBe(resume);
  const response = await page.request.get(resume!);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});
