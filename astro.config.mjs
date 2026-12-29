import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://luis.run",
  output: "static",
  trailingSlash: "always",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: { prefixDefaultLocale: false },
  },
});
