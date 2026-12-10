import { existsSync, globSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';

const external = /^[a-z][a-z\d+.-]*:/i;
const rootFiles = new Set(['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'README.md', 'CONTRIBUTING.md', 'package.json', 'package-lock.json']);
const managers = new Set(['npm', 'pnpm']);
const builtins = new Set(['install', 'i', 'ci', 'pack', 'list', 'ls', 'version', 'help', 'exec', 'dlx']);
const shellTools = new Set(['cd', 'pwd', 'git', 'node', 'python', 'python3', 'py', 'npm', 'pnpm']);

function inside(root, target) {
  const tail = relative(root, target);
  return !isAbsolute(tail) && tail !== '..' && !tail.startsWith('..' + sep);
}

function looksLikePath(value) {
  if (value.startsWith('@') || external.test(value) || /\s/.test(value)) return false;
  return rootFiles.has(value) || /^(?:\.{1,2}\/|\/|[\w.-]+\/[\w.*?/#-]+)/.test(value);
}

export function markdownTargets(line) {
  // File links support a title, angle-bracket paths with spaces and one level of filename parentheses.
  const target = /\]\(\s*(?:<([^>]+)>|((?:[^\s()\\]|\\.|\([^()\s]*\))+))(?:\s+(?:"[^"]*"|'[^']*'|\([^()]*\)))?\s*\)/g;
  const found = [...line.matchAll(target)].map(match => match[1] ?? match[2]);
  const reference = line.match(/^\s{0,3}\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))/);
  if (reference) found.push(reference[1] ?? reference[2]);
  return found;
}

function shellTokens(command) {
  return (command.match(/"(?:[^"\\]|\\.)*"|'[^']*'|[^\s]+/g) ?? []).map(t => t.replace(/^(['"])(.*)\1$/, '$2'));
}

export function checkReferences({ root, file, text, shell, warn }) {
  function checkPath(value, base) {
    if (!value || value.startsWith('#') || (external.test(value) && !/^file:/i.test(value))) return;
    let path;
    try {
      path = decodeURIComponent(value.split(/[?#]/, 1)[0]).replace(/\\([() ])/g, '$1');
    } catch {
      warn('path', 'Invalid escaped path ' + value);
      return;
    }
    if (!path) return;
    const target = resolve(base, path);
    if (!inside(root, target) || isAbsolute(path) || /^file:/i.test(path)) {
      warn('path', 'Expected a path inside the repository: ' + value);
      return;
    }
    const candidates = path.includes('*') ? globSync(relative(root, target).split(sep).join('/'), { cwd: root }).map(p => resolve(root, p)) : [target];
    if (!candidates.some(p => existsSync(p) && inside(root, realpathSync(p)))) {
      warn('path', 'Missing repository target ' + value);
    }
  }

  function checkCommand(segment, explicit) {
    const [command, ...args] = shellTokens(segment.trim().replace(/^\$\s+/, ''));
    if (!command) return;
    if (!shellTools.has(command)) {
      if (explicit && !command.startsWith('#')) warn('command', 'Unrecognized documented command ' + command);
      return;
    }
    if (command === 'cd') {
      if (args[0]) checkPath(args[0], root);
      return;
    }
    if (!managers.has(command)) {
      if (command !== 'git') {
        for (const arg of args) {
          if (looksLikePath(arg) || /^[\w.-]+\.(?:mjs|cjs|js|py)$/.test(arg)) checkPath(arg, root);
        }
      }
      return;
    }
    // npm/pnpm scripts resolve against the root manifest unless an explicit package directory is given.
    const prefix = args.findIndex(arg => ['--prefix', '--dir', '-C'].includes(arg));
    const base = prefix >= 0 && args[prefix + 1] ? resolve(root, args[prefix + 1]) : root;
    if (prefix >= 0) {
      if (!args[prefix + 1]) { warn('command', 'Missing package directory in ' + segment); return; }
      checkPath(args[prefix + 1], root);
      args.splice(prefix, 2);
    }
    if (!inside(root, base)) return;
    const run = args[0] === 'run' || args[0] === 'run-script';
    const script = run ? args[1] : args[0];
    if (!script || script.startsWith('-') || (!run && builtins.has(script))) return;
    const manifest = resolve(base, 'package.json');
    if (!existsSync(manifest) || !statSync(manifest).isFile()) { warn('command', 'No package.json for ' + segment); return; }
    try {
      const { scripts = {} } = JSON.parse(readFileSync(manifest, 'utf8'));
      if (!Object.hasOwn(scripts, script)) warn('command', 'Undefined package script ' + script + ' in ' + relative(root, manifest));
      else if (!run && command === 'npm' && !['test', 'start', 'stop', 'restart'].includes(script)) {
        warn('command', 'Use npm run ' + script + ' for a package script');
      }
    } catch (error) {
      warn('command', 'Cannot read ' + relative(root, manifest) + ': ' + error.message);
    }
  }

  function checkSnippet(snippet, isShell) {
    const value = snippet.trim();
    const first = value.replace(/^\$\s+/, '').split(/\s+/, 1)[0];
    if (isShell || shellTools.has(first) || /^\$\s/.test(value) || /^[\w-]+\s+--[a-z]/.test(value)) {
      for (const segment of value.split(/\s*(?:&&|\|\||;)\s*/)) checkCommand(segment, true);
    } else if (looksLikePath(value)) {
      checkPath(value, value.startsWith('./') || value.startsWith('../') ? resolve(root, dirname(file)) : root);
    }
  }

  if (shell) { checkSnippet(text, true); return; }
  for (const target of markdownTargets(text)) checkPath(target, resolve(root, dirname(file)));
  // A link's label can be illustrative. The destination, not the label, is the checked path.
  const prose = text.replace(/\[([^\]]*)\]\(/g, (_all, label) => '[' + label.replace(/`/g, '') + '](');
  for (const [, snippet] of prose.matchAll(/`([^`\n]+)`/g)) checkSnippet(snippet, false);
  const unformatted = text.replace(/`[^`]*`|\[[^\]]*\]\([^\n]*?\)|https?:\/\/\S+/g, ' ');
  for (const token of unformatted.matchAll(/(?:^|[\s(])((?:\.agent|\.github|tools|packages|config|docs|plans-specs|references)\/[\w./*?%-]+)/g)) {
    checkPath(token[1].replace(/\.+$/, ''), root);
  }
  for (const match of unformatted.matchAll(/\b(?:npm|pnpm)\s+run(?:-script)?\s+[\w:@-]+|\bpnpm\s+[\w-]+:[\w:-]+/g)) {
    checkSnippet(match[0], true);
  }
}
