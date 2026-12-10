import {build} from "esbuild";
import {execFileSync} from "node:child_process";
import {createRequire} from "node:module";
import {writeFileSync} from "node:fs";
const require=createRequire(import.meta.url);
await build({entryPoints:["src/index.tsx"],outfile:"dist/index.js",bundle:true,packages:"external",format:"esm",jsx:"automatic"});
execFileSync(process.execPath,[require("node:path").join(require("node:path").dirname(require.resolve("typescript/package.json")),"bin","tsc"),"-p","tsconfig.json"],{stdio:"inherit"});
writeFileSync("dist/index.d.ts",'export * from "./types/index.js"; export {default} from "./types/index.js";\n');
