// Run after Vite and the offline catalog generator. --verify only reads files.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createZip, verifyZip } from "./package-release-zip.mjs";
import { standaloneHtml } from "./standalone-html.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const downloads = path.join(dist, "downloads");
const historical = path.join(root, "releases", "historical");
const version = (await fs.readFile(path.join(root, "VERSION"), "utf8")).trim();
assert(/^\d+\.\d+\.\d+$/.test(version), "VERSION must be a numeric release");
const manifest = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
assert.equal(manifest.version, version, "VERSION and package.json must agree");
const lock = JSON.parse(await fs.readFile(path.join(root, "package-lock.json"), "utf8"));
assert.equal(lock.version, version, "VERSION and package-lock.json must agree");
assert.equal(lock.packages?.[""]?.version, version, "VERSION and package-lock.json root package must agree");
const args = process.argv.slice(2);
assert(args.length === 0 || (args.length === 1 && args[0] === "--verify"), "Usage: node scripts/package-release.mjs [--verify]");
const verifying = args[0] === "--verify";
const stem = `ui-container-atlas-v${version}`;
const compareNames = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));

const media = /\.(?:avif|gif|ico|jpe?g|otf|png|svg|ttf|webp|woff2?)$/i;
const sourceRoots = [
  ".gitignore", "README.md", "THIRD-PARTY-NOTICES.md", "VERSION", "index.html",
  "package.json", "package-lock.json", "tsconfig.json", "vite.config.mjs",
];
const omitted = new Set(["node_modules", "dist", "build", "out", "output", "downloads", "coverage", "__pycache__", "reports", "releases"]);

function safeName(name) {
  assert(name.split("/").every(part => part && part !== "." && part !== "..")
    && !/[\\:\x00-\x1f\x7f]/.test(name), `Unportable archive entry: ${name}`);
}

async function filesUnder(base, directory, accepts) {
  const result = [];
  async function walk(relative) {
    for (const entry of await fs.readdir(path.join(base, relative), { withFileTypes: true })) {
      const item = path.posix.join(relative, entry.name);
      if (entry.name.startsWith(".") || omitted.has(entry.name)) continue;
      safeName(item);
      if (entry.isDirectory()) await walk(item);
      else if (accepts(item)) {
        assert(entry.isFile(), `Expected a regular file: ${item}`);
        result.push(item);
      }
    }
  }
  await walk(directory);
  return result;
}

async function readEntries(base, names) {
  const entries = [];
  for (const name of names.toSorted(compareNames)) {
    safeName(name);
    assert((await fs.lstat(path.join(base, name))).isFile(), `Expected a regular file: ${name}`);
    entries.push({ name, bytes: await fs.readFile(path.join(base, name)) });
  }
  assert.equal(new Set(names).size, names.length, "Duplicate archive path");
  return entries;
}

async function publicFiles() {
  return filesUnder(root, "public", name => media.test(name) || /^public\/licenses\/[\w.-]+\.txt$/.test(name));
}

async function sourceEntries() {
  const paths = [...sourceRoots, ...await publicFiles()];
  const rules = {
    src: name => /\.(?:tsx?|css|json)$/.test(name) || media.test(name) || /\/templates\/.*\.html$/.test(name),
    qa: name => name === "qa/state-presentation-cases.json",
    generator: name => /\.(?:[cm]?[jt]sx?|json|css|html|md)$/.test(name) || media.test(name),
    scripts: name => /\.(?:mjs|cjs|py)$/.test(name) || /^scripts\/new-template\/[\w.-]+\.template$/.test(name),
    docs: name => name.endsWith(".md"),
    research: name => /\.(?:md|json|py)$/.test(name),
  };
  for (const [dir, accepts] of Object.entries(rules)) paths.push(...await filesUnder(root, dir, accepts));
  assert(paths.includes("generator/generate-html.mjs"), "Offline catalog generator is missing");
  return readEntries(root, paths);
}

async function htmlEntries() {
  const paths = ["index.html", ...(await publicFiles()).map(name => name.slice("public/".length))];
  paths.push(...await filesUnder(dist, "assets", name => /\.(?:css|m?js)$/.test(name) || /(?:license|notice)[^/]*\.txt$/i.test(name) || media.test(name)));
  paths.push(...await filesUnder(dist, "html", name => /\.(?:html|css|m?js|json)$/.test(name) || name === "html/assets/codicons-LICENSE.txt" || media.test(name)));
  assert(paths.includes("html/index.html") && paths.some(name => /^html\/.+\.html$/.test(name) && name !== "html/index.html"),
    "Generate the offline catalog in dist/html before packaging");
  assert(paths.some(name => /^assets\/.+\.js$/.test(name)), "Build the Vite workbench before packaging");
  const entries = await readEntries(dist, [...new Set(paths)]);
  const index = entries.find(file => file.name === "index.html");
  const markup = index.bytes.toString("utf8");
  assert(/<\/head>/i.test(markup) && !markup.includes('name="atlas-distribution"'), "Expected the built workbench entry");
  index.bytes = Buffer.from(markup.replace(/<\/head>/i, '<meta name="atlas-distribution" content="offline-html"></head>'));
  return entries;
}

async function historicalNames() {
  // The editable source ZIP deliberately omits earlier releases. Rebuilding it is supported.
  let files;
  try {
    files = await fs.readdir(historical, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const names = [];
  for (const entry of files) {
    if (!/\.(?:zip|html)$/.test(entry.name)) continue;
    assert(entry.isFile() && /^ui-container-atlas-v\d+\.\d+\.\d+(?:-(?:source|html)\.zip|\.html)$/.test(entry.name)
      && entry.name !== stem + ".html" && !entry.name.startsWith(stem + "-"), `Unexpected historical release: ${entry.name}`);
    names.push(entry.name);
  }
  return names.sort(compareNames);
}

// Swap the completed set together so all current downloads come from the same run.
async function publish(staged, previous) {
  let moved = false;
  try {
    await fs.rename(downloads, previous);
    moved = true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  try {
    await fs.rename(staged, downloads);
  } catch (error) {
    if (moved) {
      const current = await fs.stat(downloads).catch(err => {
        if (err.code !== "ENOENT") throw err;
        return undefined;
      });
      if (!current) await fs.rename(previous, downloads);
    }
    throw error;
  }
}

const archives = [
  { filename: `${stem}-source.zip`, files: await sourceEntries() },
  { filename: `${stem}-html.zip`, files: await htmlEntries() },
];
const standaloneName = stem + ".html";
const standalone = await standaloneHtml(dist);
const past = await historicalNames();
if (verifying) {
  assert(standalone.equals(await fs.readFile(path.join(downloads, standaloneName))), `Standalone workbench differs: ${standaloneName}`);
  console.log(`Verified ${standaloneName} (${standalone.length} bytes)`);
  for (const { filename, files } of archives) {
    verifyZip(await fs.readFile(path.join(downloads, filename)), files);
    console.log(`Verified ${filename} (${files.length} files)`);
  }
  for (const filename of past) {
    const original = await fs.readFile(path.join(historical, filename));
    assert(original.equals(await fs.readFile(path.join(downloads, filename))), `Historical archive differs: ${filename}`);
  }
  console.log(`Verified ${past.length} historical downloads`);
} else {
  // A sibling of dist/html and dist/assets is outside both archive input trees.
  const staging = await fs.mkdtemp(path.join(dist, ".release-"));
  try {
    const prepared = path.join(staging, "ready");
    await fs.mkdir(prepared);
    await fs.writeFile(path.join(prepared, standaloneName), standalone);
    for (const { filename, files } of archives) {
      const bytes = createZip(files);
      verifyZip(bytes, files);
      await fs.writeFile(path.join(prepared, filename), bytes);
    }
    for (const filename of past) await fs.copyFile(path.join(historical, filename), path.join(prepared, filename));
    await publish(prepared, path.join(staging, "previous"));
    console.log(`Created dist/downloads/${standaloneName} (${standalone.length} bytes)`);
    for (const { filename, files } of archives)
      console.log(`Created dist/downloads/${filename} (${files.length} files)`);
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
  }
}
