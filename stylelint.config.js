/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
  ignoreFiles: ["dist/**"],
  rules: {
    "declaration-no-important": true,
    "max-nesting-depth": [
      1,
      { ignoreAtRules: ["media", "supports", "container"] },
    ],
    "selector-max-id": 0,
  },
};
