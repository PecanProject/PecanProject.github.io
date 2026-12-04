const fs = require("node:fs");
const path = require("node:path");
const site = require("./docusaurus.config");

const docs = process.env.PACKAGE_DOCS_DIR;
if (!docs) {
  throw new Error("Set PACKAGE_DOCS_DIR to the package-documentation checkout.");
}

const versions = fs.readdirSync(docs, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .filter(name => name !== "assets" && !name.startsWith("."))
  .filter(name => fs.statSync(path.join(docs, name, "index.html"), { throwIfNoEntry: false })?.isFile())
  .sort((a, b) => b.localeCompare(a, "en", { numeric: true }));

// The package project has one Docusaurus route. Its navigation returns to the
// parent website through ordinary same-tab links, including on local previews.
function websiteLinks(item) {
  if (item.items) return { ...item, items: item.items.map(websiteLinks) };
  if (item.to?.startsWith("/")) {
    return { ...item, to: `pathname://..${item.to}`, target: "_self" };
  }
  return item;
}

const { navbar, footer } = site.themeConfig;
const [[preset, options]] = site.presets;
module.exports = {
  ...site,
  baseUrl: "/package-documentation/",
  url: "https://pecanproject.org",
  staticDirectories: [],
  favicon: `../${site.favicon}`,
  customFields: { ...site.customFields, versions },
  themeConfig: {
    ...site.themeConfig,
    navbar: {
      ...navbar,
      logo: { ...navbar.logo, src: `../${navbar.logo.src}`, href: "pathname://../", target: "_self" },
      items: navbar.items.map(websiteLinks),
    },
    footer: { ...footer, links: footer.links.map(websiteLinks) },
  },
  presets: [[preset, { ...options, blog: false, sitemap: false, pages: { path: "package-landing" } }]],
};
