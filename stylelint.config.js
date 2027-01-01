const fromToken = ["/^var\\(--/", "inherit"];

/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
  ignoreFiles: ["dist/**"],
  rules: {
    "declaration-no-important": true,
    "max-nesting-depth": [
      1,
      { ignoreAtRules: ["media", "supports", "container", "layer"] },
    ],
    "selector-max-id": 0,
    // `:global()` es de Astro.
    "selector-pseudo-class-no-unknown": [
      true,
      { ignorePseudoClasses: ["global"] },
    ],

    // Los valores sueltos solo pueden vivir en tokens.css.
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": [
      "/^(rgb|hsl)a?$/",
      "/^(hwb|lab|lch|oklab|oklch|color|color-mix)$/",
      "/gradient$/",
      "cubic-bezier",
      "linear",
      "steps",
    ],
    "unit-disallowed-list": [
      ["px", "rem", "em", "ms", "s"],
      { ignoreMediaFeatureNames: { rem: ["width"] } },
    ],
    "declaration-property-value-allowed-list": {
      "font-size": fromToken,
      "font-weight": fromToken,
      "line-height": fromToken,
      "letter-spacing": fromToken,
    },
    "declaration-property-value-disallowed-list": {
      "/^(transition|animation)/": ["/\\b(ease|ease-in|ease-in-out|linear)\\b/"],
    },
  },
  overrides: [
    {
      files: ["src/styles/tokens.css"],
      rules: {
        "color-no-hex": null,
        "function-disallowed-list": null,
        "unit-disallowed-list": null,
      },
    },
  ],
};
