import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function blankPreservingNewlines(segment) {
  return segment.replace(/[^\n]/g, ' ');
}

/**
 * Strip TypeScript type-only declarations and annotations while preserving physical line numbers.
 * Used as an offline fallback on Node < 22 where --experimental-strip-types is unavailable;
 * Node 22.13+ executes TypeScript natively via process.features.typescript / --experimental-strip-types.
 */
export function stripTypeScriptTypes(source) {
  // 1. Mask string literals, template literals (simple) and comments so regexes never touch their interiors.
  const tokens = [];
  let masked = '';
  for (let i = 0; i < source.length;) {
    if (source.startsWith('//', i)) {
      const end = source.indexOf('\n', i);
      const slice = end === -1 ? source.slice(i) : source.slice(i, end);
      tokens.push(slice);
      masked += `\x00C${tokens.length - 1}\x00`;
      i += slice.length;
    } else if (source.startsWith('/*', i)) {
      const end = source.indexOf('*/', i + 2);
      const slice = end === -1 ? source.slice(i) : source.slice(i, end + 2);
      tokens.push(slice);
      masked += `\x00C${tokens.length - 1}\x00` + '\n'.repeat((slice.match(/\n/g) || []).length);
      i += slice.length;
    } else if (source[i] === "'" || source[i] === '"' || source[i] === '`') {
      const q = source[i];
      let j = i + 1;
      while (j < source.length) {
        if (source[j] === '\\') { j += 2; continue; }
        if (source[j] === q) { j++; break; }
        j++;
      }
      const slice = source.slice(i, j);
      tokens.push(slice);
      masked += `\x00S${tokens.length - 1}\x00` + '\n'.repeat((slice.match(/\n/g) || []).length);
      i = j;
    } else {
      masked += source[i++];
    }
  }

  // 2. Remove `export interface Name ... { ... }` and `export type Name = ...`
  let out = '';
  for (let i = 0; i < masked.length;) {
    const ifaceMatch = masked.slice(i).match(/^(?:export\s+)?interface\s+[A-Za-z_$][\w$]*(?:\s*<[^>{]*>)?(?:\s+extends\s+[^{]+)?\s*\{/);
    if (ifaceMatch && (i === 0 || /[\n;{}]/.test(masked[i - 1]) || /^\s+$/.test(masked.slice(Math.max(0, masked.lastIndexOf('\n', i - 1)), i)))) {
      let depth = 1;
      let j = i + ifaceMatch[0].length;
      while (j < masked.length && depth > 0) {
        if (masked[j] === '{') depth++;
        else if (masked[j] === '}') depth--;
        j++;
      }
      out += blankPreservingNewlines(masked.slice(i, j));
      i = j;
      continue;
    }
    const typeAliasMatch = masked.slice(i).match(/^(?:export\s+)?type\s+[A-Za-z_$][\w$]*(?:\s*<[^>=]*>)?\s*=/);
    if (typeAliasMatch && (i === 0 || /[\n;{}]/.test(masked[i - 1]) || /^\s+$/.test(masked.slice(Math.max(0, masked.lastIndexOf('\n', i - 1)), i)))) {
      let depth = 0;
      let j = i + typeAliasMatch[0].length;
      while (j < masked.length) {
        const ch = masked[j];
        if (ch === '{' || ch === '(' || ch === '[') depth++;
        else if (ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
        else if (depth === 0 && ch === ';') { j++; break; }
        else if (depth === 0 && ch === '\n') {
          const rest = masked.slice(j + 1).trimStart();
          if (!rest.startsWith('|') && !rest.startsWith('&') && !rest.startsWith('?')) break;
        }
        j++;
      }
      out += blankPreservingNewlines(masked.slice(i, j));
      i = j;
      continue;
    }
    out += masked[i++];
  }
  masked = out;

  // 3. Remove `import type ...` and `export type { ... }` and inline `type Foo` specifiers
  masked = masked.replace(/^[ \t]*(?:import|export)\s+type\s+[^;\n]+;?/gm, m => blankPreservingNewlines(m));
  masked = masked.replace(/\b(import|export)\s*\{([^}]*)\}/g, (_full, kw, specifiers) => {
    const kept = specifiers
      .split(',')
      .map(s => s.trim())
      .filter(s => s && !/^type\s+/.test(s));
    return `${kw} { ${kept.join(', ')} }`;
  });

  // 4. Strip function/call generic type parameters: `function foo<T = any>(` or `new Map<string, any>(`
  function stripBalancedAngles(text, pattern) {
    let res = '';
    let idx = 0;
    while (idx < text.length) {
      const sub = text.slice(idx);
      const m = sub.match(pattern);
      if (!m) { res += sub; break; }
      const start = idx + m.index + m[1].length;
      res += text.slice(idx, start);
      if (text[start] !== '<') { idx = start; continue; }
      let depth = 1;
      let j = start + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === '<') depth++;
        else if (text[j] === '>' && text[j - 1] !== '=') depth--;
        j++;
      }
      if (depth === 0 && /^\s*\(/.test(text.slice(j))) {
        res += blankPreservingNewlines(text.slice(start, j));
        idx = j;
      } else {
        res += '<';
        idx = start + 1;
      }
    }
    return res;
  }
  masked = stripBalancedAngles(masked, /(\bfunction\s+[A-Za-z_$][\w$]*|\b(?:Map|Set|Array|Promise|WeakMap|WeakSet))(?=<)/);
  masked = stripBalancedAngles(masked, /(\b[A-Za-z_$][\w$]*)(?=<[^;\n{}]*>\s*\()/);

  // 5. Strip `readonly ` modifier
  masked = masked.replace(/\breadonly\s+/g, '         ');

  // 6. Strip return type annotations `): ReturnType {` or `): ReturnType =>`
  // Never cross `,`, `}`, `;`, `?`, `:`, or `=` (unless `=>`) at top level so ternary `cond ? fn(x) : alt` is untouched.
  let cleaned = '';
  for (let i = 0; i < masked.length;) {
    if (masked[i] === ')' && /^\s*:\s*[A-Za-z_${[(]/.test(masked.slice(i + 1))) {
      // Find matching '(' backwards to check whether we are inside a ternary expression
      let pBack = 1;
      let openIdx = i - 1;
      while (openIdx >= 0 && pBack > 0) {
        if (masked[openIdx] === ')') pBack++;
        else if (masked[openIdx] === '(') pBack--;
        openIdx--;
      }
      const prefixLine = masked.slice(Math.max(0, masked.lastIndexOf('\n', openIdx), masked.lastIndexOf(';', openIdx)), openIdx + 1);
      const looksLikeTernaryBranch = prefixLine.includes('?');

      let j = i + 1;
      while (j < masked.length && /\s/.test(masked[j])) j++;
      if (!looksLikeTernaryBranch && masked[j] === ':') {
        let k = j + 1;
        let depth = 0;
        let angle = 0;
        let foundBody = false;
        while (k < masked.length) {
          const ch = masked[k];
          if (ch === '(' || ch === '[') depth++;
          else if (ch === ')' || ch === ']') {
            if (depth === 0) break;
            depth--;
          } else if (ch === '<') angle++;
          else if (ch === '>' && masked[k - 1] !== '=') angle = Math.max(0, angle - 1);
          else if (depth === 0 && angle === 0) {
            if (masked.startsWith('=>', k)) {
              foundBody = true;
              break;
            }
            if (ch === '}' || ch === ',' || ch === ';' || ch === '?' || ch === ':' || ch === '=') {
              break;
            }
            if (ch === '{') {
              const afterBrace = masked.slice(k + 1);
              let bDepth = 1, mIdx = 0;
              while (mIdx < afterBrace.length && bDepth > 0) {
                if (afterBrace[mIdx] === '{') bDepth++;
                else if (afterBrace[mIdx] === '}') bDepth--;
                mIdx++;
              }
              const trailing = afterBrace.slice(mIdx).trimStart();
              if (bDepth === 0 && (trailing.startsWith('{') || trailing.startsWith('=>') || trailing.startsWith('|') || trailing.startsWith('&'))) {
                k += 1 + mIdx;
                continue;
              }
              foundBody = true;
              break;
            }
          }
          k++;
        }
        if (foundBody) {
          cleaned += ')' + masked.slice(i + 1, j) + blankPreservingNewlines(masked.slice(j, k));
          i = k;
          continue;
        }
      }
    }
    cleaned += masked[i++];
  }
  masked = cleaned;

  // 7. Strip variable and parameter `: Type` annotations (not ternary `? a : b` and not object property `{ key: val }`)
  function stripColonAnnotations(input) {
    let result = '';
    const stack = []; // { kind: 'paren' | 'obj' | 'block', hasQuestion: boolean }
    let i = 0;
    while (i < input.length) {
      const ch = input[i];
      if (ch === '(') {
        stack.push({ kind: 'paren', hasQuestion: false });
        result += ch;
        i++;
        continue;
      }
      if (ch === ')') {
        if (stack[stack.length - 1]?.kind === 'paren') stack.pop();
        result += ch;
        i++;
        continue;
      }
      if (ch === '{') {
        const before = result.trimEnd();
        const prevChar = before[before.length - 1] || '';
        const isObj = ['=', ':', '(', ',', '[', '?'].includes(prevChar) || /\breturn$/.test(before);
        stack.push({ kind: isObj ? 'obj' : 'block', hasQuestion: false });
        result += ch;
        i++;
        continue;
      }
      if (ch === '}') {
        stack.pop();
        result += ch;
        i++;
        continue;
      }
      if (ch === '?' && input[i + 1] !== ':' && input[i + 1] !== '.' && input[i + 1] !== '?') {
        if (stack.length > 0) stack[stack.length - 1].hasQuestion = true;
      }
      const ctx = stack[stack.length - 1];
      if (ch === ':' || (ch === '?' && input[i + 1] === ':')) {
        const before = result;
        const lineStart = Math.max(before.lastIndexOf('\n'), before.lastIndexOf(';'), before.lastIndexOf('{'));
        const stmtPrefix = before.slice(lineStart + 1);
        const isVarDecl = /^\s*(?:export\s+)?(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*$/.test(stmtPrefix);
        const inParen = ctx?.kind === 'paren' && !ctx.hasQuestion && !stmtPrefix.includes('?');
        if (isVarDecl || inParen) {
          let j = i + (ch === '?' ? 2 : 1);
          let pDepth = 0, bDepth = 0, aDepth = 0, kDepth = 0;
          while (j < input.length) {
            const c = input[j];
            if (c === '(') pDepth++;
            else if (c === ')') { if (pDepth === 0 && bDepth === 0 && aDepth === 0 && kDepth === 0) break; pDepth = Math.max(0, pDepth - 1); }
            else if (c === '{') bDepth++;
            else if (c === '}') { if (bDepth === 0) break; bDepth--; }
            else if (c === '[') kDepth++;
            else if (c === ']') { if (kDepth === 0) break; kDepth--; }
            else if (c === '<') aDepth++;
            else if (c === '>' && input[j - 1] !== '=') aDepth = Math.max(0, aDepth - 1);
            else if (pDepth === 0 && bDepth === 0 && aDepth === 0 && kDepth === 0 && (c === '=' || c === ',' || c === ';')) {
              if (c === '=' && input[j + 1] === '>') { j += 2; continue; }
              break;
            }
            j++;
          }
          result += blankPreservingNewlines(input.slice(i, j));
          i = j;
          continue;
        }
      }
      result += ch;
      i++;
    }
    return result;
  }
  masked = stripColonAnnotations(masked);

  // 8. Strip `as const` and `as Type` assertions (`expr as Type | null`)
  masked = masked.replace(
    /\s+as\s+(?:const\b|[A-Za-z_$][\w$.]*(?:<[^>;,\n)]*>)?(?:\[\])*(?:\s*\|\s*(?:null|undefined|[A-Za-z_$][\w$.]*(?:<[^>;,\n)]*>)?(?:\[\])*))*)/g,
    m => blankPreservingNewlines(m)
  );

  // 9. Restore strings and comments
  masked = masked.replace(/\x00([CS])(\d+)\x00\n*/g, (_all, _kind, idx) => tokens[Number(idx)]);
  return masked;
}

function transpileGraph(entryFile, baseDir, scratchDir, visited = new Set()) {
  const absEntry = resolve(entryFile);
  if (visited.has(absEntry)) return;
  visited.add(absEntry);

  const rel = relative(baseDir, absEntry);
  const outPath = join(scratchDir, rel.replace(/\.tsx?$/i, '.js'));
  mkdirSync(dirname(outPath), { recursive: true });
  const raw = readFileSync(absEntry, 'utf8');
  const js = extname(absEntry).startsWith('.ts') ? stripTypeScriptTypes(raw) : raw;
  writeFileSync(outPath, js, 'utf8');

  // Follow relative imports (`from './foo.js'` or `from './foo.ts'`) inside baseDir
  for (const match of js.matchAll(/\bfrom\s+['"](\.\.?\/[^'"]+)['"]/g)) {
    const spec = match[1];
    const candidateJs = resolve(dirname(absEntry), spec);
    const candidateTs = candidateJs.replace(/\.js$/i, '.ts');
    const actual = existsSync(candidateTs) ? candidateTs : (existsSync(candidateJs) ? candidateJs : null);
    if (actual && !relative(baseDir, actual).startsWith('..')) {
      transpileGraph(actual, baseDir, scratchDir, visited);
    }
  }
  return outPath;
}

export async function importTypeScriptModule(filePath) {
  const abs = resolve(filePath);
  if (process.features?.typescript) {
    // Node 22.13+ native TypeScript loader (falls back to graph transpilation if .js -> .ts specifier resolution is needed)
    try {
      return await import(pathToFileURL(abs).href);
    } catch {
      // Fall through to scratch directory graph transpilation when sibling `.js` specifiers map to `.ts` sources
    }
  }
  const baseDir = dirname(abs);
  const scratch = mkdtempSync(join(tmpdir(), 'gui3-ts-import-'));
  writeFileSync(join(scratch, 'package.json'), '{"type":"module"}\n', 'utf8');
  try {
    const entryOut = transpileGraph(abs, baseDir, scratch);
    return await import(pathToFileURL(entryOut).href);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
