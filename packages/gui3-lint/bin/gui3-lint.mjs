#!/usr/bin/env node
import { readdirSync, statSync } from 'node:fs';
import { dirname, extname, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const help = `Usage: gui3-lint [--cwd DIR] [--format text|json] [--tokens FILE] [--icons FILE] [--max-warnings N] [FILE|DIR ...]
Checks CSS, JS, JSX, TS and TSX. With no paths, checks the current package.
Paths are relative to --cwd. Exit 0 = pass, 1 = findings, 2 = usage or configuration error.`;
const extensions = new Set(['.css','.js','.jsx','.mjs','.cjs','.ts','.tsx','.mts','.cts']);
const ignored = new Set(['node_modules','.git','.cache','dist','build','coverage','.next']);

function discover(path, files) {
  const stat = statSync(path);
  if (stat.isDirectory()) {
    for (const entry of readdirSync(path, {withFileTypes:true}).sort((a,b)=>a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
      if (entry.isSymbolicLink() || (entry.isDirectory() && ignored.has(entry.name))) continue;
      if (entry.isDirectory() || entry.isFile()) discover(resolve(path,entry.name), files);
    }
  } else if (stat.isFile() && extensions.has(extname(path))) files.add(path);
}

async function lintJS(files, cwd, registries) {
  if (!files.length) return [];
  const [{ESLint}, {default:plugin}] = await Promise.all([import('eslint'),import('../src/eslint.mjs')]);
  const configs = [{
    files:['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'], ...plugin.configs.recommended,
    settings:{gui3:registries}
  }];
  if (files.some(path=>/\.[cm]?tsx?$/.test(path))) {
    const parser = await import('@typescript-eslint/parser');
    configs.push({files:['**/*.{ts,tsx,mts,cts}'],languageOptions:{parser}});
  }
  const engine = new ESLint({cwd,overrideConfigFile:true,overrideConfig:configs,ignore:false});
  return (await engine.lintFiles(files)).flatMap(result=>result.messages.map(item=>({
    file:result.filePath,line:item.line ?? 1,column:item.column ?? 1,
    severity:item.severity === 2 ? 'error' : 'warning',rule:item.ruleId || 'eslint/parser',message:item.message
  })));
}

async function lintCSS(files, cwd, registries) {
  if (!files.length) return [];
  const [{default:stylelint},{styleConfig}] = await Promise.all([import('stylelint'),import('../src/stylelint-config.mjs')]);
  const result = await stylelint.lint({cwd,files,config:styleConfig(registries),globbyOptions:{expandDirectories:false}});
  return result.results.flatMap(file=>file.warnings.map(item=>({
    file:file.source,line:item.line,column:item.column,severity:item.severity,rule:item.rule,message:item.text
  })));
}

async function main() {
  const {values,positionals} = parseArgs({allowPositionals:true,options:{
    help:{type:'boolean',short:'h'},cwd:{type:'string'},format:{type:'string',default:'text'},
    tokens:{type:'string'},icons:{type:'string'},'max-warnings':{type:'string'}
  }});
  if (values.help) { console.log(help); return; }
  if (!['text','json'].includes(values.format)) throw new Error('Expected --format text or json.');
  if (values['max-warnings'] !== undefined && !/^\d+$/.test(values['max-warnings'])) throw new Error('Expected non-negative integer for --max-warnings.');
  const cwd = resolve(values.cwd || '.');
  const registries = {cwd,tokens:values.tokens,icons:values.icons};
  const files = new Set();
  for (const path of positionals.length ? positionals : ['.']) discover(resolve(cwd,path),files);
  if (!files.size) throw new Error('No supported files in the supplied paths.');
  // ESLint limits its file matching to cwd. A common ancestor permits explicit sibling paths.
  let root = cwd;
  while ([...files].some(file=>/^\.\.(?:[\\/]|$)/.test(relative(root,file)))) {
    const parent = dirname(root);
    if (parent === root) break;
    root = parent;
  }
  const paths = [...files];
  const [js,css] = await Promise.all([
    lintJS(paths.filter(path=>extname(path) !== '.css'),root,registries),
    lintCSS(paths.filter(path=>extname(path) === '.css'),cwd,registries)
  ]);
  const diagnostics = [...js,...css];
  for (const item of diagnostics) item.file = relative(cwd,item.file).replaceAll('\\','/');
  diagnostics.sort((a,b)=>a.file.localeCompare(b.file,'en') || a.line-b.line || a.column-b.column || a.rule.localeCompare(b.rule,'en'));
  const errors = diagnostics.filter(row=>row.severity === 'error').length;
  const warnings = diagnostics.length-errors;
  if (values.format === 'json') console.log(JSON.stringify({files:paths.length,errors,warnings,diagnostics},null,2));
  else {
    for (const item of diagnostics) console.log(`${item.file}:${item.line}:${item.column} ${item.severity} ${item.rule}  ${item.message}`);
    console.log(`${paths.length} file(s), ${errors} error(s), ${warnings} warning(s).`);
  }
  if (errors || warnings > Number(values['max-warnings'] ?? Infinity)) process.exitCode = 1;
}

main().catch(error=>{console.error(`gui3-lint: ${error.message}`);process.exitCode=2;});
