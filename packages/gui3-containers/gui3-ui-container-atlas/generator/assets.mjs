import fs from "node:fs/promises";
import path from "node:path";

function stylesheetUrls(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter(([tag]) => /\brel=["']stylesheet["']/i.test(tag))
    .map(([tag]) => tag.match(/\bhref=["']([^"']+)["']/i)?.[1])
    .filter(Boolean);
}

export async function copyStyles(dist, output, generator) {
  const index = await fs.readFile(path.join(dist, "index.html"), "utf8");
  const urls = stylesheetUrls(index);
  if (!urls.length)
    throw new Error(
      "Build the site before exporting HTML. No production stylesheet was found in dist/index.html.",
    );
  const domain = "https://offline.invalid";
  const copied = new Set();
  function resolveUrl(reference, from) {
    const url = new URL(reference, domain + "/" + from);
    if (url.origin !== domain)
      throw new Error(
        "External stylesheet dependency cannot be used offline: " + url.href,
      );
    return { file: decodeURIComponent(url.pathname.slice(1)), hash: url.hash };
  }
  async function copy(file) {
    if (copied.has(file)) return;
    if (
      file
        .split("/")
        .some((segment) => !segment || segment === ".." || segment === ".") ||
      file.includes("\\")
    )
      throw new Error("Invalid asset path: " + file);
    copied.add(file);
    const source = path.join(dist, file);
    const target = path.join(output, file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    if (!file.endsWith(".css")) {
      await fs.copyFile(source, target);
      return;
    }
    const dependencies = new Set();
    function portable(reference) {
      if (reference.startsWith("data:") || reference.startsWith("#"))
        return reference;
      const resolved = resolveUrl(reference, file);
      dependencies.add(resolved.file);
      return (
        path.posix.relative(path.posix.dirname(file), resolved.file) +
        resolved.hash
      );
    }
    const css = (await fs.readFile(source, "utf8"))
      .replace(
        /url\(\s*(?:(["'])(.*?)\1|([^)]*?))\s*\)/g,
        (_, quote, quoted, bare) => `url("${portable(quoted ?? bare.trim())}")`,
      )
      .replace(
        /@import\s+(["'])([^"']+)\1/g,
        (_, quote, ref) => `@import "${portable(ref)}"`,
      );
    await fs.writeFile(target, css);
    for (const dep of dependencies) await copy(dep);
  }
  const styles = urls.map((url) => resolveUrl(url, "index.html").file);
  for (const file of styles) await copy(file);
  await fs.mkdir(path.join(output, "assets"), { recursive: true });
  await fs.copyFile(
    path.join(generator, "offline.css"),
    path.join(output, "assets", "offline.css"),
  );
  await fs.copyFile(
    path.join(dist, "licenses/codicons-LICENSE.txt"),
    path.join(output, "assets/codicons-LICENSE.txt"),
  );
  return [...styles, "assets/offline.css"];
}
