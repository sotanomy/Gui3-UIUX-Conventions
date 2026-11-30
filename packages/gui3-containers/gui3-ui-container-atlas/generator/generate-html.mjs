import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { copyStyles } from "./assets.mjs";

const generator = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(generator);
const dist = path.join(root, "dist");
const output = path.join(dist, "html");
const require = createRequire(import.meta.url);
const safeId = /^[a-z0-9][a-z0-9._-]*$/i;

// Build beside the destination so the completed export can move into place in one rename.
async function publish(staged, previous) {
  let moved = false;
  try {
    await fs.rename(output, previous);
    moved = true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  try {
    await fs.rename(staged, output);
  } catch (error) {
    if (moved) await fs.rename(previous, output);
    throw error;
  }
}
async function generate() {
  await fs.access(path.join(dist, "index.html")).catch(() => {
    throw new Error(
      "The production build is missing. Run npm run build before generating the standalone HTML.",
    );
  });
  const work = await fs.mkdtemp(path.join(dist, ".offline-"));
  try {
    const staged = path.join(work, "site");
    await fs.mkdir(staged);
    const styles = await copyStyles(dist, staged, generator);
    const module = path.join(work, "render.cjs");
    await build({
      entryPoints: [path.join(generator, "render.tsx")],
      outfile: module,
      bundle: true,
      jsx: "automatic",
      platform: "node",
      format: "cjs",
      loader: { ".css": "empty" },
      logLevel: "silent",
    });
    const { catalog, directory, benchmarkFile, benchmarkIndex, overview, statePage } = require(module);
    const ids = new Set();
    let states = 0;
    const themes = [
      { theme: "light", base: staged },
      ...["dark", "hc-light", "hc-dark"].map(theme => ({theme, base: path.join(staged, theme)})),
    ];
    for (const { theme, base } of themes) {
      await fs.mkdir(base, { recursive: true });
      await fs.writeFile(
        path.join(base, "index.html"),
        directory({ styles, theme }),
      );
      await fs.writeFile(path.join(base, benchmarkFile), benchmarkIndex({ styles, theme }));
    }
    for (const node of catalog) {
      if (!safeId.test(node.id) || ids.has(node.id))
        throw new Error("Invalid or duplicate container ID: " + node.id);
      ids.add(node.id);
      const stateIds = new Set(["index"]);
      for (const state of node.states) {
        if (!safeId.test(state.id) || stateIds.has(state.id.toLowerCase()))
          throw new Error(
            node.id + ": invalid or colliding state ID " + state.id,
          );
        stateIds.add(state.id.toLowerCase());
      }
      for (const { theme, base } of themes) {
        const appearance = { styles, theme };
        const pages = path.join(base, "pages", node.id);
        await fs.mkdir(pages, { recursive: true });
        await fs.writeFile(
          path.join(pages, "index.html"),
          overview(appearance, node),
        );
        for (const state of node.states)
          await fs.writeFile(
            path.join(pages, state.id + ".html"),
            statePage(appearance, node, state),
          );
      }
      states += node.states.length;
    }
    await publish(staged, path.join(work, "previous"));
    console.log(
      `Generated four GUI3 theme variants in dist/html. Each theme includes the catalog and app benchmarks, ${catalog.length} container indexes and ${states} state pages.`,
    );
  } finally {
    await fs.rm(work, { recursive: true, force: true });
  }
}
await generate();
