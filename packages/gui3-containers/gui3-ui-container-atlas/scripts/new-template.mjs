import { mkdir, mkdtemp, open, readFile, rename, rm, rmdir, stat, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const templateRoot = join(scriptDir, "..", "src", "templates");
const registry = join(templateRoot, "registry.ts");
const starterFiles = ["index.ts", "metadata.ts", "states.ts", "parts.ts", "Specimen.tsx", "styles.css"];
const usage = "Usage: npm run template:new -- my-template";

function checkedSlug(args) {
  const [slug] = args;
  if (args.length !== 1 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug) ||
      /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(slug) || slug.length > 64) {
    throw new Error(`${usage}\nUse one lowercase name of up to 64 characters, starting with a letter. Separate words with hyphens. Windows device names are reserved.`);
  }
  return slug;
}

function insertAtMarker(source, marker, addition) {
  const matches = [...source.matchAll(new RegExp("^([ \\t]*)// " + marker + "[ \\t]*\\r?$", "gm"))];
  if (matches.length !== 1) {
    throw new Error(`Expected one “// ${marker}” line in src/templates/registry.ts. Restore the marker and retry.`);
  }
  const [match] = matches;
  const lineEnd = match[0].endsWith("\r") ? "\r\n" : "\n";
  const position = match.index;
  return source.slice(0, position) + match[1] + addition + lineEnd + source.slice(position);
}

function register(source, slug) {
  const alias = "template_" + slug.replaceAll("-", "_");
  if (new RegExp(`["']\\./${slug}(?:/index)?(?:\\.tsx?)?["']`).test(source) ||
      new RegExp(`\\b${alias}\\b`).test(source)) {
    throw new Error(`The registry already references ${slug}. Choose a different template name.`);
  }
  const imports = insertAtMarker(source, "End template imports",
    `import { template as ${alias} } from "./${slug}/index";`);
  return insertAtMarker(imports, "End template entries", alias + ",");
}

async function createTemplate(slug) {
  const lockPath = join(templateRoot, ".new-template.lock");
  const lock = await open(lockPath, "wx").catch(error => {
    if (error.code !== "EEXIST") throw error;
    throw new Error("Another template creation holds src/templates/.new-template.lock. Retry when it finishes. If an interrupted process left the lock, review the directory and registry before removing it.");
  });
  const destination = join(templateRoot, slug);
  let scratch;
  let directoryCreated = false;
  let registered = false;
  const created = [];
  try {
    const original = await readFile(registry, "utf8");
    const updated = register(original, slug);
    const title = slug.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
    scratch = await mkdtemp(join(templateRoot, ".new-template-"));
    const nextRegistry = join(scratch, "registry.ts.tmp");
    await writeFile(nextRegistry, updated, { mode: (await stat(registry)).mode & 0o777 });
    for (const name of starterFiles) {
      const input = await readFile(join(scriptDir, "new-template", name + ".template"), "utf8");
      await writeFile(join(scratch, name), input.replaceAll("__SLUG__", slug).replaceAll("__TITLE__", title));
    }
    await mkdir(destination).catch(error => {
      if (error.code !== "EEXIST") throw error;
      throw new Error(`src/templates/${slug} already exists. Choose a different template name.`);
    });
    directoryCreated = true;
    for (const name of starterFiles) {
      await rename(join(scratch, name), join(destination, name));
      created.push(name);
    }
    if (await readFile(registry, "utf8") !== original) {
      throw new Error("src/templates/registry.ts changed during creation. Retry to include the newer edits.");
    }
    await rename(nextRegistry, registry);
    registered = true;
  } finally {
    try {
      if (directoryCreated && !registered) {
        for (const name of created) await unlink(join(destination, name));
        await rmdir(destination);
      }
    } finally {
      try {
        if (scratch) await rm(scratch, { recursive: true, force: true });
      } finally {
        await lock.close();
        await unlink(lockPath);
      }
    }
  }
  console.log(`Created src/templates/${slug}/ and registered atlas-templates.${slug}.\nEdit the metadata, states, parts and specimen, then run npm run dev.`);
}

try {
  const args = process.argv.slice(2);
  if (args.length === 1 && ["-h", "--help"].includes(args[0])) console.log(usage);
  else await createTemplate(checkedSlug(args));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
