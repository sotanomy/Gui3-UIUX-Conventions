// Build a portable workbench from Vite's emitted entry and its local asset graph.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

const media = /\.(?:avif|gif|ico|jpe?g|otf|png|svg|ttf|webp|woff2?)$/i;
const origin = "https://atlas-build.invalid";

function resolveAsset(reference, importer) {
  const url = new URL(reference, new URL(importer, origin + "/"));
  assert.equal(
    url.origin,
    origin,
    "Standalone assets must come from the Vite build",
  );
  const name = decodeURIComponent(url.pathname.slice(1));
  assert(
    /^assets\/(?:[a-zA-Z0-9_.-]+\/)*[a-zA-Z0-9_.-]+$/.test(name) &&
      !name.split("/").some((part) => part === "." || part === ".."),
    "Unexpected asset path: " + name,
  );
  return name;
}

function attribute(tag, key) {
  return tag.match(new RegExp("\\s" + key + "=[\"']([^\"']+)[\"']", "i"))?.[1];
}

async function readAsset(dist, name) {
  const filename = path.join(dist, name);
  assert.equal(
    await fs.realpath(filename),
    filename,
    "Asset must be inside the physical Vite output: " + name,
  );
  assert(
    (await fs.lstat(filename)).isFile(),
    "Expected a regular asset: " + name,
  );
  return fs.readFile(filename);
}

async function bundleAsset(dist, name, kind) {
  const entry = await readAsset(dist, name);
  const result = await build({
    stdin: { contents: entry, loader: kind, sourcefile: name },
    bundle: true,
    write: false,
    platform: "browser",
    format: "esm",
    target: "es2022",
    charset: "utf8",
    minify: true,
    legalComments: "inline",
    logLevel: "silent",
    supported: { "inline-script": true, "inline-style": true },
    plugins: [
      {
        name: "local-vite-assets",
        setup(plugin) {
          plugin.onResolve({ filter: /.*/ }, (args) => {
            if (args.kind === "url-token" && /^(data:|#)/.test(args.path))
              return { path: args.path, external: true };
            const asset = resolveAsset(args.path, args.importer || name);
            assert(
              media.test(asset) || /\.(?:css|m?js)$/i.test(asset),
              "Unsupported bundle dependency: " + asset,
            );
            return { path: asset, namespace: "atlas-asset" };
          });
          plugin.onLoad(
            { filter: /.*/, namespace: "atlas-asset" },
            async (args) => ({
              contents: await readAsset(dist, args.path),
              loader: media.test(args.path)
                ? "dataurl"
                : args.path.endsWith(".css")
                  ? "css"
                  : "js",
            }),
          );
        },
      },
    ],
  });
  assert.equal(
    result.outputFiles.length,
    1,
    "Unexpected extra output while embedding " + name,
  );
  const text = result.outputFiles[0].text;
  if (kind === "js") {
    assert(
      !/<\/script\b/i.test(text),
      "Unescaped HTML script terminator in emitted JavaScript",
    );
    // An HTML comment opener followed by a script start can put the HTML tokenizer
    // into the double-escaped script state. Escaping '<' retains the JS string/regex value.
    return text.replaceAll("<!--", "\\x3c!--");
  }
  assert(
    !/<\/style\b/i.test(text),
    "Unescaped HTML style terminator in emitted CSS",
  );
  return text;
}

export async function standaloneHtml(distPath) {
  const dist = await fs.realpath(distPath);
  let markup = await fs.readFile(path.join(dist, "index.html"), "utf8");
  assert(
    !/name=["']atlas-distribution["']/i.test(markup),
    "Expected original Vite workbench markup",
  );
  const scripts = [...markup.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)];
  assert.equal(scripts.length, 1, "Expected one Vite workbench entry module");
  const scriptTag = scripts[0][0];
  const entry = attribute(scriptTag, "src");
  assert(
    entry && attribute(scriptTag, "type") === "module",
    "Missing Vite entry module URL",
  );
  const script = await bundleAsset(
    dist,
    resolveAsset(entry, "index.html"),
    "js",
  );
  markup = markup.replace(scriptTag, "");
  let styles = 0;
  for (const [tag] of markup.matchAll(/<link\b[^>]*>/gi)) {
    const rel = attribute(tag, "rel");
    if (rel === "modulepreload") {
      markup = markup.replace(tag, "");
    } else {
      assert.equal(rel, "stylesheet", "Unexpected Vite link tag: " + tag);
      const href = attribute(tag, "href");
      assert(href, "Missing stylesheet URL");
      const css = await bundleAsset(
        dist,
        resolveAsset(href, "index.html"),
        "css",
      );
      markup = markup.replace(tag, () => "<style>" + css + "</style>");
      styles++;
    }
  }
  assert(
    styles > 0 && /<head>/i.test(markup) && /<\/body>/i.test(markup),
    "Incomplete workbench HTML",
  );
  const digest = createHash("sha256").update(script).digest("base64");
  const policy =
    "default-src 'none'; script-src 'sha256-" +
    digest +
    "'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; base-uri 'none'; form-action 'none'";
  const codicons = await fs.readFile(
    path.join(dist, "licenses/codicons-LICENSE.txt"),
    "utf8",
  );
  const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const themes = await Promise.all(["GitHub-Light-Default", "One-Dark-Pro"].map(async name => {
    const license = await fs.readFile(path.join(dist, "licenses", name + "-LICENSE.txt"), "utf8");
    return "<h2>" + name.replaceAll("-", " ") + "</h2><pre>" + escape(license) + "</pre>";
  }));
  const notice =
    '<template id="atlas-font-license"><p>VS Code Codicons by Microsoft · CC BY 4.0</p><pre>' +
    escape(codicons) + "</pre>" + themes.join("") + "</template>";
  markup = markup.replace(
    /<head>/i,
    () =>
      '<head><meta http-equiv="Content-Security-Policy" content="' +
      policy +
      '"><meta name="atlas-distribution" content="standalone">',
  );
  return Buffer.from(
    markup.replace(
      /<\/body>/i,
      () => notice + '<script type="module">' + script + "</script></body>",
    ),
  );
}
