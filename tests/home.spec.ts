import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const pages = [
  { path: "/", lang: "en", menu: "Menu", other: "Español" },
  { path: "/es/", lang: "es", menu: "Menú", other: "English" },
];
const sections = ["home", "work", "values", "about", "contact"];

const overflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .options({ rules: { "target-size": { enabled: true } } })
    .analyze();
  expect(violations).toEqual([]);
}

for (const { path, lang, menu, other } of pages) {
  test.describe(path, () => {
    test("declara su idioma y tiene un solo h1", async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("h1")).toHaveCount(1);
    });

    for (const width of [360, 1440]) {
      test(`no tiene errores de axe a ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await expectNoViolations(page);
      });
    }

    for (const width of [320, 360, 640, 768, 1023, 1024, 1440, 1920]) {
      test(`nada se desborda a ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        expect(await overflow(page)).toBe(0);
      });
    }

    test("aguanta el zoom y el texto al 200 %", async ({ page }) => {
      // Ampliar al 200 % una ventana de 1440 × 900 equivale a una de 720 × 450.
      await page.setViewportSize({ width: 720, height: 450 });
      await page.goto(path);
      expect(await overflow(page)).toBe(0);
      for (const width of [360, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.addStyleTag({ content: "html { font-size: 200% }" });
        expect(await overflow(page)).toBe(0);
      }
    });

    test("el índice lleva a cada sección y al otro idioma", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const nav = page.locator(".side-index");
      const hrefs = await nav
        .locator(".sections a")
        .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual(sections.map((id) => `#${id}`));
      for (const id of sections) await expect(page.locator(`#${id}`)).toHaveCount(1);
      await nav.getByRole("link", { name: other }).click();
      await expect(page.locator("html")).not.toHaveAttribute("lang", lang);
    });

    test("el menú móvil se maneja con el teclado", async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(path);
      const button = page.getByRole("button", { name: menu });
      const panel = page.locator("#mobile-menu");

      await page.keyboard.press("Tab");
      await expect(page.locator(".skip-link")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(page.locator(".bar .home")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();

      await page.keyboard.press("Enter");
      await expect(panel).toBeVisible();
      await expectNoViolations(page);
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
      await expect(button).toBeFocused();

      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(panel).toBeHidden();
      // La sección queda justo debajo de la barra, no tapada por ella.
      await expect
        .poll(async () =>
          Math.round((await page.locator("#work").boundingBox())?.y ?? -1),
        )
        .toBe(56);
    });
  });
}

test("a 1440 px coincide con las medidas de Figma", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const box = async (selector: string) => {
    const rect = await page.locator(selector).first().boundingBox();
    if (!rect) throw new Error(`${selector} no se ve`);
    return rect;
  };
  const near = (value: number, figma: number, margin = 2) =>
    expect(Math.abs(value - figma)).toBeLessThanOrEqual(margin);

  const title = await box(".hero-title");
  near(title.x, 491);
  near(title.y, 286);
  near(title.width, 696);
  near((await box(".status")).y, 661, 4);
  near((await box("#work")).y, 900);

  const image = await box(".project .image");
  near(image.x, 965);
  near(image.width, 459);
  near(image.height, 344);

  const portrait = await box(".portrait");
  near(portrait.x, 965);
  near(portrait.width, 459);
  near(portrait.height, 459);
  const contact = await box("#contact");
  near(contact.height, 900);
  // En Figma, la línea base de «Say hello!» queda a 16 px del final.
  const closing = await box(".closing");
  near(contact.y + contact.height - (closing.y + closing.height), 16);

  const crystal = await box(".crystal");
  near(crystal.height, 689);
});

for (const width of [390, 1440]) {
  test(`nada se mueve al cargar despacio a ${width} px`, async ({ page }) => {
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
    await page.goto("/");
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

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("el menú móvil abre y navega", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page
      .locator("#mobile-menu")
      .getByRole("link", { name: "Contact" })
      .click();
    await expect(page).toHaveURL(/#contact$/);
  });
});
