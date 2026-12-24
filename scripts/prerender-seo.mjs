import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_IMAGE,
  PRERENDER_PAGES,
  PUBLIC_NAV,
  SITE_NAME,
  SITE_URL,
  SPA_FALLBACK_PAGE,
} from "../src/seo/pageMeta.js";

const distDir = path.resolve("dist");
const templatePath = path.join(distDir, "index.html");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function canonicalUrl(page) {
  const canonicalPath = page.canonicalPath || page.path || "/";
  return `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`;
}

function renderHead(page) {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const canonical = page.omitCanonical ? "" : escapeHtml(canonicalUrl(page));
  const robots = escapeHtml(page.robots || "index,follow");
  const image = escapeHtml(DEFAULT_IMAGE);
  const canonicalTags = canonical
    ? `
    <link rel="canonical" href="${canonical}" />
    <meta property="og:url" content="${canonical}" />`
    : "";

  return `<!-- seo:start -->
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="${robots}" />${canonicalTags}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
    <!-- seo:end -->`;
}

function renderBody(page) {
  const links = PUBLIC_NAV.map(
    (item) =>
      `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`,
  ).join("");

  return `<!-- seo-body:start -->
      <main class="seo-fallback">
        <p class="seo-fallback-brand">${SITE_NAME}</p>
        <h1>${escapeHtml(page.heading)}</h1>
        <p>${escapeHtml(page.summary)}</p>
        <nav aria-label="Filmgraph pages">
          <ul>${links}</ul>
        </nav>
      </main>
      <!-- seo-body:end -->`;
}

function applyPage(template, page) {
  if (!template.includes("<!-- seo:start -->") || !template.includes("<!-- seo-body:start -->")) {
    throw new Error("SEO markers are missing from dist/index.html");
  }

  return template
    .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, renderHead(page))
    .replace(/<!-- seo-body:start -->[\s\S]*?<!-- seo-body:end -->/, renderBody(page));
}

const template = await readFile(templatePath, "utf8");

await writeFile(path.join(distDir, "app.html"), applyPage(template, SPA_FALLBACK_PAGE));

for (const page of PRERENDER_PAGES) {
  const outputPath = path.join(distDir, page.file);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, applyPage(template, page));
  console.log(`Prerendered ${page.path} -> ${page.file}`);
}

console.log("Prerendered SPA fallback -> app.html");
