import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const slugs = ["sartorial-class", "confejas"];
const locales = [
  { lang: "en", base: "", view: "View project" },
  { lang: "es", base: "/es", view: "Ver proyecto" },
];
const site = "https://luis.run";

for (const { lang, base, view } of locales) {
  test(`la home en ${lang} enlaza cada caso, en orden`, async ({ page }) => {
    await page.goto(`${base}/`);
    const links = page.getByRole("link", { name: view });
    expect(
      await links.evaluateAll((all) => all.map((a) => a.getAttribute("href"))),
    ).toEqual(slugs.map((slug) => `${base}/work/${slug}/`));
    // Toda la fila es pulsable, también la imagen.
    const image = page.locator(".project .image").first();
    await image.scrollIntoViewIfNeeded();
    const box = await image.boundingBox();
    await page.mouse.click((box?.x ?? 0) + 20, (box?.y ?? 0) + 20);
    await expect(page).toHaveURL(`${base}/work/${slugs[0]}/`);
  });

  for (const slug of slugs) {
    const path = `${base}/work/${slug}/`;

    test.describe(path, () => {
      test("tiene metadatos, idiomas e imagen para compartir", async ({
        page,
        request,
      }) => {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          /.{50,}/,
        );
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          site + path,
        );
        for (const [hreflang, prefix] of [
          ["en", ""],
          ["es", "/es"],
          ["x-default", ""],
        ]) {
          await expect(
            page.locator(`link[rel="alternate"][hreflang="${hreflang}"]`),
          ).toHaveAttribute("href", `${site}${prefix}/work/${slug}/`);
        }
        const image = await page
          .locator('meta[property="og:image"]')
          .getAttribute("content");
        const response = await request.get(new URL(image ?? "").pathname);
        expect(response.headers()["content-type"]).toContain("image/jpeg");
      });

      test("el índice lleva a secciones que existen", async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(path);
        const hrefs = await page
          .locator(".side-index .sections a")
          .evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""));
        expect(hrefs.length).toBeGreaterThan(3);
        for (const href of hrefs) {
          await expect(
            page.locator(`[id="${decodeURIComponent(href.slice(1))}"]`),
          ).toHaveCount(1);
        }
      });

      for (const width of [320, 768, 1024, 1440]) {
        test(`sin errores de axe ni desbordes a ${width} px`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(path);
          const { violations } = await new AxeBuilder({ page })
            .options({ rules: { "target-size": { enabled: true } } })
            .analyze();
          expect(violations).toEqual([]);
          expect(
            await page.evaluate(
              () =>
                document.documentElement.scrollWidth -
                document.documentElement.clientWidth,
            ),
          ).toBe(0);
        });
      }

      test("las imágenes no mueven la página al cargar", async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.route(/\.(avif|webp)$/, async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          await route.continue();
        });
        await page.goto(path, { waitUntil: "domcontentloaded" });
        await page.evaluate(() => document.fonts.ready);
        const before = await page.evaluate(
          () => document.documentElement.scrollHeight,
        );
        for (const image of await page.locator("main img").all()) {
          await image.scrollIntoViewIfNeeded();
          await expect
            .poll(() =>
              image.evaluate((img) => (img as HTMLImageElement).naturalWidth),
            )
            .toBeGreaterThan(0);
        }
        const after = await page.evaluate(
          () => document.documentElement.scrollHeight,
        );
        // 1 px de margen: los tamaños generados se redondean.
        expect(Math.abs(after - before)).toBeLessThanOrEqual(1);
      });
    });
  }
}

test("el selector de idioma mantiene el caso", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/confejas/");
  await page
    .locator(".side-index")
    .getByRole("link", { name: "Español" })
    .click();
  await expect(page).toHaveURL("/es/work/confejas/");
});
