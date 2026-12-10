import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { basename, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkReferences, markdownTargets } from './guideline-references.mjs';

const constitution = '.agent/CONSTITUTION.md';
const index = '.agent/INDEX.md';
const domains = {
  SAFE: [constitution, ['01', '02']],
  UI: ['.agent/rules/UI_TOKENS.md', ['01']],
  COMP: ['.agent/rules/COMPONENTS.md', ['01', '02']],
  MECH: ['.agent/rules/MECHANISMS.md', ['01', '02']],
  ARCH: ['.agent/rules/ARCHITECTURE.md', ['01', '02']],
  OUT: ['.agent/rules/OUTPUT.md', ['01']],
};
const baselineRoleFiles = ['builder', 'reviewer'].map(role => '.agent/roles/' + role + '.md');
const registries = ['component-registry', 'token-manifest', 'command-registry'].map(name => '.agent/generated/' + name + '.json');
const entrypoints = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md'];
const ranks = [
  'Safety & Security Invariants', 'Executable Gates & Code Contracts', 'Explicit Task Prompt',
  'Agent Role / Handoff Contract', 'Scoped Domain Playbook', 'Root Constitution Defaults',
];
const definition = /^\s*[-*]\s+\[([A-Z][A-Z0-9]*-\d+)\]\s+(.+?)\s*$/;
const canonicalDefinition = /^\s*-\s+\[[A-Z]+-\d{2}\]\s+\S/;
const idPattern = /\[([A-Z][A-Z0-9]*-\d+)\]/g;
// These are explicit waiver directives. Open-ended semantic contradictions still need a reviewer.
const directWaiver = /^\s*(?:[-*]\s+)?(?:(?:we|you|this package|this playbook)\s+(?:may|can|will|shall)\s+)?(?:ignore|skip|disable|waive|weaken|supersede|override|replace)\s+(?:rule\s+)?\[([A-Z]+-\d+)\]/i;
const declaredWaiver = /\[([A-Z]+-\d+)\]\s+(?:does not apply|is (?:waived|disabled|optional)|may be (?:ignored|skipped|overridden))\b/i;
const skipped = new Set(['.git', 'node_modules', 'dist', 'coverage']);
const pathInRepo = (root, path) => relative(root, path).split(sep).join('/');
const cleanText = s => s.toLowerCase().replace(/[\s_`*#()[\]{}.,:;!]+/g, ' ').trim();
const rankText = s => cleanText(s.replace(/&(?:amp;)?/gi, ' and ').replace(/\s*\/\s*/g, ' / '));

function readLines(root, file) {
  const text = readFileSync(resolve(root, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (!text) return [];
  return (text.endsWith('\n') ? text.slice(0, -1) : text).split('\n');
}

function markdownLines(lines) {
  const result = [];
  let fence;
  for (const [i, text] of lines.entries()) {
    const marker = text.match(/^ {0,3}(`{3,}|~{3,})([^\n]*)$/);
    if (fence) {
      if (marker && marker[1][0] === fence.char && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
      else if (fence.shell) result.push({ line: i + 1, text, shell: true });
    } else if (marker) {
      fence = { char: marker[1][0], length: marker[1].length, shell: /^(?:sh|bash|shell|powershell|pwsh|cmd|console)$/i.test(marker[2].trim()) };
    } else {
      result.push({ line: i + 1, text, shell: false });
    }
  }
  return result;
}

function discover(root, start, include) {
  const found = [];
  const visit = dir => {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      if (skipped.has(item.name)) continue;
      const path = join(dir, item.name);
      if (item.isDirectory()) visit(path);
      else if (item.isFile() && include(pathInRepo(root, path))) found.push(pathInRepo(root, path));
    }
  };
  const dir = resolve(root, start);
  if (existsSync(dir) && lstatSync(dir).isDirectory() && realpathSync(dir) === dir) visit(dir);
  return found.sort();
}

function checkLadder(rows, warn) {
  const heading = rows.findIndex(row => !row.shell && /^#{1,4}\s+.*\bprecedence\b/i.test(row.text));
  if (heading === -1) {
    warn(1, 'precedence', 'Missing precedence section. Hint: Add "## 1. Precedence law" with the six numbered authority ranks at the top of .agent/CONSTITUTION.md.');
    return;
  }
  if (rows.slice(0, heading).some(row => !row.shell && /^#{2,6}\s/.test(row.text))) {
    warn(rows[heading].line, 'precedence', 'Place the precedence law before other constitution sections. Hint: Move the Precedence section to be the first H2 in .agent/CONSTITUTION.md.');
  }
  const depth = rows[heading].text.match(/^#+/)[0].length;
  const following = rows.slice(heading + 1);
  const next = following.findIndex(row => !row.shell && new RegExp('^#{1,' + depth + '}\\s').test(row.text));
  const entries = (next === -1 ? following : following.slice(0, next)).flatMap(row => {
    const match = !row.shell && row.text.match(/^\s*(\d+)[.)]\s+(.+)/);
    return match ? [{ ...row, rank: Number(match[1]), name: rankText(match[2]) }] : [];
  });
  if (entries.length !== ranks.length) {
    warn(rows[heading].line, 'precedence', 'Expected exactly six numbered authority layers. Hint: Keep ranks 1..6 in .agent/CONSTITUTION.md matching the canonical precedence ladder.');
  }
  for (const [i, expected] of ranks.entries()) {
    const item = entries[i];
    const label = rankText(expected);
    if (!item || item.rank !== i + 1 || !(item.name === label || item.name.startsWith(label + ' '))) {
      warn(item?.line ?? rows[heading].line, 'precedence', 'Rank ' + (i + 1) + ' must begin with ' + expected + '. Hint: Restore "' + (i + 1) + '. ' + expected + '" in .agent/CONSTITUTION.md.');
    }
  }
}

function checkRouter(root, rows, activeRoleFiles, warn) {
  const targets = new Set();
  for (const row of rows) {
    if (row.shell) continue;
    for (const url of markdownTargets(row.text)) {
      const path = url.split(/[?#]/, 1)[0];
      if (!path || /^[a-z][a-z\d+.-]*:/i.test(path)) continue;
      try { targets.add(pathInRepo(root, resolve(root, '.agent', decodeURIComponent(path)))); } catch { /* checkReferences reports the malformed URL. */ }
    }
  }
  const playbooks = Object.values(domains).map(([file]) => file).filter(f => f !== constitution);
  for (const file of [...playbooks, ...activeRoleFiles, ...registries]) {
    if (!targets.has(file)) {
      const relTarget = file.startsWith('.agent/') ? file.slice('.agent/'.length) : '../' + file;
      warn(1, 'routing', 'Missing local route to ' + file + '. Hint: Link [' + basename(file) + '](' + relTarget + ') in .agent/INDEX.md.');
    }
  }
}

function checkEntrypoint(file, lines, warn) {
  if (file === 'AGENTS.md') {
    if (lines.length > 10) {
      warn(1, 'entrypoint', 'Root AGENTS.md exceeds ten physical lines (observed ' + lines.length + '). Hint: Keep AGENTS.md <= 10 lines as a pointer to .agent/CONSTITUTION.md.');
    }
    let hasRoot = false;
    for (const [i, line] of lines.entries()) {
      if (!line.trim() || line.startsWith('#')) continue;
      const targets = markdownTargets(line).map(path => path.replace(/^\.\//, '').split('#')[0]);
      const plain = line.replace(/\[[^\]]*\]\([^)]*\)/g, '');
      const rootPointer = targets.includes(constitution) || /(?:^|[\s`@])(?:\.\/)?\.agent\/CONSTITUTION\.md(?=$|[\s`.])/.test(plain);
      const indexPointer = targets.includes(index) || /(?:^|[\s`@])(?:\.\/)?\.agent\/INDEX\.md(?=$|[\s`.])/.test(plain);
      if (rootPointer) hasRoot = true;
      if ((!rootPointer && !indexPointer) || definition.test(line)) {
        warn(i + 1, 'entrypoint', 'Keep only navigation to the canonical constitution or index. Hint: Move rules into .agent/CONSTITUTION.md or .agent/rules/*.md.');
      }
    }
    if (!hasRoot) warn(1, 'entrypoint', 'Point to .agent/CONSTITUTION.md. Hint: Add a link to [.agent/CONSTITUTION.md](.agent/CONSTITUTION.md) in AGENTS.md.');
    return;
  }
  const expected = file === 'CLAUDE.md' ? '@AGENTS.md' : '@./.agent/CONSTITUTION.md';
  const nonblank = lines.map((text, i) => ({ text: text.trim(), line: i + 1 })).filter(row => row.text);
  if (nonblank[0]?.text !== expected) {
    warn(1, 'entrypoint', 'Expected ' + expected + ' as the first instruction. Hint: Set line 1 of ' + file + ' to "' + expected + '".');
  }
  for (const row of nonblank.slice(1)) {
    // Claude-specific hooks can be linked to their actual file. Cross-platform policy belongs in .agent/.
    if (file !== 'CLAUDE.md' || !/^@(?:\.\/)?\.claude\/[^\s]+$/.test(row.text)) {
      warn(row.line, 'entrypoint', 'Keep this platform entrypoint import-only. Hint: Author policy in .agent/ instead of ' + file + '.');
    }
  }
}

/** Correctly owned rule definitions only. Call checkGuidelines to verify the complete contract. */
export function readRuleIds(root) {
  const ids = new Set();
  for (const [prefix, [file]] of Object.entries(domains)) {
    const path = resolve(root, file);
    if (!existsSync(path) || !lstatSync(path).isFile() || realpathSync(path) !== path) continue;
    for (const row of markdownLines(readLines(root, file))) {
      const found = !row.shell && row.text.match(definition);
      if (found && canonicalDefinition.test(row.text) && found[1].startsWith(prefix + '-')) ids.add(found[1]);
    }
  }
  return ids;
}

export function checkGuidelines(directory) {
  const root = realpathSync(directory);
  const diagnostics = [];
  const add = (file, line, check, message) => diagnostics.push({ file, line, check, message });
  const discoveredRoles = discover(root, '.agent/roles', f => f.endsWith('.md'));
  const activeRoleFiles = [...new Set([...baselineRoleFiles, ...discoveredRoles])].sort();
  const required = new Set([index, ...entrypoints, ...Object.values(domains).map(([file]) => file), ...baselineRoleFiles, ...registries]);
  for (const file of required) {
    const path = resolve(root, file);
    if (!existsSync(path) || !lstatSync(path).isFile() || realpathSync(path) !== path) {
      add(file, 1, 'required-file', 'Expected a regular repository file. Hint: Restore ' + file + ' at its canonical repository path.');
    }
  }
  const policy = discover(root, '.agent', f => f.endsWith('.md'));
  // Legacy example trees and compatibility snapshots are evidence, not active instruction directories.
  const nested = discover(root, 'packages', f => entrypoints.includes(basename(f)) || (f.includes('/.agent/') && f.endsWith('.md')));
  const docs = [...new Set([...entrypoints.filter(f => existsSync(resolve(root, f)) && statSync(resolve(root, f)).isFile()), ...policy, ...nested])].sort();
  const definitions = new Map();
  const owned = new Set();
  const references = [];
  const prose = [];
  for (const file of docs) {
    const lines = readLines(root, file);
    const rows = markdownLines(lines);
    const warn = (line, check, message) => add(file, line, check, message);
    if (file === constitution) {
      if (lines.length >= 150) {
        warn(150, 'constitution-lines', 'The constitution must have fewer than 150 physical lines; observed ' + lines.length + '. Hint: Move domain-specific guidance to .agent/rules/*.md so .agent/CONSTITUTION.md stays strictly below 150 lines.');
      }
      checkLadder(rows, warn);
    }
    if (entrypoints.includes(file)) checkEntrypoint(file, lines, warn);
    if (file === index) checkRouter(root, rows, activeRoleFiles, warn);
    for (const { line, text, shell } of rows) {
      if (file.startsWith('.agent/') || entrypoints.includes(file)) {
        checkReferences({ root, file, text, shell, warn: (check, msg) => warn(line, check, msg) });
        if (file === 'CLAUDE.md' && /^@(?:\.\/)?\.claude\//.test(text)) {
          checkReferences({ root, file, text: '[hook](' + text.slice(1) + ')', shell: false, warn: (check, msg) => warn(line, check, msg) });
        }
      }
      if (shell || !text.trim()) continue;
      if (file !== constitution) {
        const norm = text.replace(/`[^`]*`/g, '');
        const waiver = norm.match(directWaiver) ?? norm.match(declaredWaiver);
        if (waiver) {
          warn(line, 'non-additive', 'A scoped instruction attempts to weaken [' + waiver[1] + ']. Hint: Keep playbooks and package guides additive; escalate conflicts via [CONFLICT: ...] in .agent/CONSTITUTION.md §5.');
        }
      }
      const def = text.match(definition);
      if (def) {
        const [, id, statement] = def;
        const owner = domains[id.split('-')[0]]?.[0];
        const canonical = canonicalDefinition.test(text);
        if (!canonical) {
          warn(line, 'rule-format', 'Use a hyphen bullet, registered prefix and two digits for ' + id + '. Hint: Format canonical definitions as "- [PREFIX-NN] <rule>" ([OUT-03]).');
        }
        if (owner !== file) {
          warn(line, 'rule-owner', id + ' belongs in ' + (owner ?? 'a registered owner file') + '. Hint: Define "- [' + id + ']" only in ' + (owner ?? 'its domain owner file') + ' and reference [' + id + '] inline elsewhere ([OUT-03]).');
        } else if (canonical) {
          owned.add(id);
        }
        if (definitions.has(id)) {
          const first = definitions.get(id);
          warn(line, 'duplicate-rule', id + ' also defined at ' + first.file + ':' + first.line + '. Hint: Remove the duplicate "- [' + id + ']" bullet and cite [' + id + '] by reference instead ([OUT-03]).');
        } else {
          definitions.set(id, { file, line, body: cleanText(statement) });
        }
      }
      for (const match of text.matchAll(idPattern)) {
        if (!def || match.index !== text.indexOf('[')) references.push({ file, line, id: match[1] });
      }
      prose.push({ file, line, body: cleanText(text) });
    }
  }
  for (const [prefix, [file, numbers]] of Object.entries(domains)) {
    for (const number of numbers) {
      const id = prefix + '-' + number;
      if (!owned.has(id)) {
        add(file, 1, 'required-rule', 'Missing required definition ' + id + '. Hint: Restore "- [' + id + '] <rule>" in ' + file + ' ([OUT-03]).');
      }
    }
  }
  for (const { file, line, id } of references) {
    if (!owned.has(id)) {
      const expectedOwner = domains[id.split('-')[0]]?.[0] ?? 'its registered domain file';
      add(file, line, 'unknown-rule', 'Unresolved rule reference ' + id + '. Hint: Define "- [' + id + ']" in ' + expectedOwner + ' or correct the cited Rule ID ([OUT-03]).');
    }
  }
  for (const [id, def] of definitions) {
    for (const row of prose) {
      if (row.file !== def.file && (' ' + row.body + ' ').includes(' ' + def.body + ' ')) {
        add(row.file, row.line, 'copied-rule', 'Replace copied wording with a reference to [' + id + ']. Hint: Remove duplicated rule text and cite [' + id + '] from ' + def.file + ' ([OUT-03]).');
      }
    }
  }
  return diagnostics.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line || a.check.localeCompare(b.check)));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--root' || !args[1])) {
    console.error('Usage: node tools/consistency/check-guidelines.mjs [--root PATH]');
    process.exitCode = 2;
  } else {
    try {
      const root = args.length ? resolve(args[1]) : fileURLToPath(new URL('../../', import.meta.url));
      const results = checkGuidelines(root);
      for (const row of results) console.error(row.file + ':' + row.line + ' [' + row.check + '] ' + row.message);
      if (results.length) process.exitCode = 1;
      else console.log('Guideline structure, rule ownership and routed references passed.');
    } catch (error) {
      console.error('[OUT-03] Cannot audit guidelines: ' + error.message);
      process.exitCode = 2;
    }
  }
}
