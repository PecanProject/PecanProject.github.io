const noBadInternalLinks = require("./eslint-rules/no-bad-internal-links");

module.exports = [
  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { local: { rules: { "no-bad-internal-links": noBadInternalLinks } } },
    rules: { "local/no-bad-internal-links": "error" },
  },
];
