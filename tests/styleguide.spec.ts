import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const path = "/styleguide/";

/** Contraste WCAG entre dos colores `rgb(r, g, b)`. */
function contrast(a: string, b: string): number {
  const [light = 0, dark = 0] = [a, b]
    .map((color) => {
      const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? [])
        .map((channel) => Number(channel) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test("no se indexa ni aparece en el sitemap", async ({ page, request }) => {
  await page.goto(path);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  expect(sitemap).toContain("https://luis.run/es/");
  expect(sitemap).not.toContain("styleguide");
});

test("no tiene errores de axe", async ({ page }) => {
  await page.goto(path);
  const { violations } = await new AxeBuilder({ page })
    .options({ rules: { "target-size": { enabled: true } } })
    .analyze();
  expect(violations).toEqual([]);
});

test("los textos llegan a 4,5:1 sobre el fondo", async ({ page }) => {
  await page.goto(path);
  // axe no mide el contraste sobre una imagen de fondo, y el ruido lo es.
  const colors = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement("i"));
    const read = (token: string) => {
      probe.style.color = `var(${token})`;
      return getComputedStyle(probe).color;
    };
    return {
      bg: read("--color-bg"),
      text: read("--color-text"),
      muted: read("--color-text-muted"),
      gradientEnd: read("--bone-400"),
    };
  });
  for (const color of [colors.text, colors.muted, colors.gradientEnd]) {
    expect(contrast(color, colors.bg)).toBeGreaterThanOrEqual(4.5);
  }
});

test("la rejilla coincide con las medidas de Figma a 1440 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  const columns = page.getByTestId("grid").locator("> div");
  const fifth = await columns.nth(4).boundingBox();
  const last = await columns.nth(11).boundingBox();
  // En Figma, el contenido empieza en x = 491 y mide 933 px.
  expect(Math.abs((fifth?.x ?? 0) - 491)).toBeLessThan(1);
  expect(
    Math.abs((last?.x ?? 0) + (last?.width ?? 0) - (fifth?.x ?? 0) - 933),
  ).toBeLessThan(1);
});

for (const [width, count] of [
  [320, 4],
  [360, 4],
  [768, 6],
  [1440, 12],
  [1920, 12],
] as const) {
  test(`a ${width} px hay ${count} columnas y nada se desborda`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    await expect(
      page.getByTestId("grid").locator("> div:visible"),
    ).toHaveCount(count);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}

for (const width of [390, 1440]) {
  test(`la fuente no mueve la página al llegar tarde a ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => {
      const state = window as Window & { cls?: number };
      state.cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          state.cls =
            (state.cls ?? 0) +
            (entry as PerformanceEntry & { value: number }).value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.route("**/*.woff2", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.continue();
    });
    await page.goto(path);
    await page.waitForFunction(() =>
      [...document.fonts].some(
        ({ family, status }) =>
          family.includes("LQ Sans") &&
          !family.includes("fallback") &&
          status === "loaded",
      ),
    );
    await page.waitForTimeout(300);
    const cls = await page.evaluate(
      () => (window as Window & { cls?: number }).cls,
    );
    expect(cls).toBeLessThan(0.05);
  });
}
