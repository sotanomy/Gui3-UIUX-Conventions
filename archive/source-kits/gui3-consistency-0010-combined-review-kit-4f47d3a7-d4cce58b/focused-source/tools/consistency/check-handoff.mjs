import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url));
const defaultFixture = 'tools/consistency/fixtures/handoff/passing-handoff.md';

export const REQUIRED_HANDOFF_SECTIONS = [
  'Layers Touched',
  'Registry Items Reused / Added',
  'Verification Proof',
  'Overrides / Gaps / Follow-ups',
];

const PLACEHOLDER_TOKENS = /^(?:tbd|todo|fixme|n\/a|na|pending|placeholder|\.{2,}|-+|_+|<[^>]+>|\[[^\]]*(?:tbd|todo|fill|insert|placeholder)[^\]]*\])$/i;
const REVISION_PATTERN = /\b(?:[0-9a-f]{7,40}|release\/[\w.-]+|0\.1\.0[\w.-]*|sha-?256|commit|tree|seed)\b/i;
const COMMAND_PATTERN = /\b(?:npm\s+(?:run\s+\S+|test|ci)|pnpm\s+\S+|node\s+\S+|git\s+\S+|python3?\s+\S+|\.githooks\/\S+)\b/;
const EXIT_PATTERN = /\b(?:exit(?:\s+code|\s+status)?\s*[:=]?\s*\d+|status\s*[:=]?\s*\d+|exited\s+\d+)\b/i;

function normalizeMarkdownBody(lines) {
  return lines
    .map(line => line.replace(/<!--[\s\S]*?-->/g, '').trim())
    .filter(line => line && !/^[-*_]{3,}$/.test(line) && !/^[-*+]\s*$/.test(line) && !/^\|\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?$/.test(line));
}

function matchSectionHeading(rawLine) {
  const trimmed = rawLine.trim();
  for (const name of REQUIRED_HANDOFF_SECTIONS) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match ATX heading (`## Layers Touched:` or `### Layers Touched`), bold lead-in (`**Layers Touched:** value`), or plain `Layers Touched:`
    const atx = trimmed.match(new RegExp(`^#{1,6}\\s+\\*{0,2}${escaped}\\*{0,2}\\s*:?\\s*(.*)$`));
    if (atx) return { name, inline: atx[1].trim() };
    const bold = trimmed.match(new RegExp(`^(?:[-*+]\\s+)?\\*\\*${escaped}\\s*:?\\*\\*\\s*:?\\s*(.*)$`));
    if (bold) return { name, inline: bold[1].trim() };
    const plain = trimmed.match(new RegExp(`^(?:[-*+]\\s+)?${escaped}\\s*:\\s*(.*)$`));
    if (plain) return { name, inline: plain[1].trim() };
    const tableRow = trimmed.match(new RegExp(`^\\|\\s*\\*{0,2}${escaped}\\*{0,2}\\s*:?\\s*\\|\\s*(.*?)\\s*\\|\\s*$`));
    if (tableRow) return { name, inline: tableRow[1].trim(), isTableRow: true };
  }
  return null;
}

export function checkHandoffText(text, sourceLabel = 'PR_BODY') {
  const issues = [];
  const rawLines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const sections = new Map();
  let current = null;
  let inFence = false;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (/^ {0,3}(?:`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      if (current) current.lines.push(line);
      continue;
    }
    if (!inFence) {
      const matched = matchSectionHeading(line);
      if (matched) {
        if (sections.has(matched.name)) {
          issues.push({
            file: sourceLabel,
            line: i + 1,
            rule: 'OUT-02',
            message: `Duplicate handoff section "${matched.name}:". Hint: Include each of the four [OUT-02] sections exactly once.`,
          });
        } else {
          const entry = { name: matched.name, line: i + 1, lines: matched.inline ? [matched.inline] : [] };
          sections.set(matched.name, entry);
          current = matched.isTableRow ? null : entry;
        }
        continue;
      }
      // A top-level unrelated heading ends the previous section
      if (current && /^#{1,3}\s+\S/.test(line.trim())) {
        current = null;
      }
    }
    if (current) current.lines.push(line);
  }

  for (const required of REQUIRED_HANDOFF_SECTIONS) {
    const section = sections.get(required);
    if (!section) {
      issues.push({
        file: sourceLabel,
        line: 1,
        rule: 'OUT-02',
        message: `Missing required handoff heading "${required}:". Hint: Include all four [OUT-02] headings ("Layers Touched:", "Registry Items Reused / Added:", "Verification Proof:", "Overrides / Gaps / Follow-ups:").`,
      });
      continue;
    }
    const meaningful = normalizeMarkdownBody(section.lines);
    if (meaningful.length === 0) {
      issues.push({
        file: sourceLabel,
        line: section.line,
        rule: 'OUT-02',
        message: `Section "${required}:" is empty. Hint: Record substantive details for "${required}:" or write "None" explicitly when an optional set is empty.`,
      });
      continue;
    }
    const joined = meaningful.join('\n').trim();
    const cleanedToken = joined.replace(/^[-*+]\s+/, '').replace(/`/g, '').trim();
    if (PLACEHOLDER_TOKENS.test(cleanedToken)) {
      issues.push({
        file: sourceLabel,
        line: section.line,
        rule: 'OUT-02',
        message: `Section "${required}:" contains a placeholder ("${cleanedToken}"). Hint: Replace placeholders with concrete evidence or write "None" explicitly when applicable.`,
      });
      continue;
    }
    const isExplicitNone = /^None\.?$/.test(cleanedToken);
    if (required === 'Layers Touched' && isExplicitNone) {
      issues.push({
        file: sourceLabel,
        line: section.line,
        rule: 'OUT-02',
        message: `Section "Layers Touched:" cannot be "None". Hint: Name the architectural layers, owning package/tooling scope, and changed paths.`,
      });
    }
    if (required === 'Verification Proof') {
      if (isExplicitNone) {
        issues.push({
          file: sourceLabel,
          line: section.line,
          rule: 'OUT-02',
          message: `Section "Verification Proof:" cannot be "None". Hint: Record the tested revision/digest, exact command, exit code, and observation.`,
        });
      } else {
        const missingParts = [];
        if (!REVISION_PATTERN.test(joined)) missingParts.push('tested revision or SHA-256 digest');
        if (!COMMAND_PATTERN.test(joined)) missingParts.push('executed command');
        if (!EXIT_PATTERN.test(joined)) missingParts.push('exact exit code (e.g., exit 0)');
        if (missingParts.length > 0) {
          issues.push({
            file: sourceLabel,
            line: section.line,
            rule: 'OUT-02',
            message: `Section "Verification Proof:" is missing ${missingParts.join(', ')}. Hint: Under "Verification Proof:", give the revision, command, exit code, and observation.`,
          });
        }
      }
    }
    if (required === 'Overrides / Gaps / Follow-ups' && !isExplicitNone) {
      for (const m of joined.matchAll(/\[GAP:([^\]]*)\]/g)) {
        const parts = m[1].split('|').map(s => s.trim()).filter(Boolean);
        if (parts.length < 3) {
          issues.push({
            file: sourceLabel,
            line: section.line,
            rule: 'OUT-02',
            message: `Malformed [GAP: ...] entry in "Overrides / Gaps / Follow-ups:". Hint: Use "[GAP: Missing item | Owner / where it should live | Blocked step]" and assign each gap to an owner.`,
          });
        }
      }
      if (/\bgap\b/i.test(joined) && !/\b(?:owner|executor|planner|coordinator|@gui3\/|packages\/|tools\/|0[1-4])\b/i.test(joined)) {
        issues.push({
          file: sourceLabel,
          line: section.line,
          rule: 'OUT-02',
          message: `Open gap in "Overrides / Gaps / Follow-ups:" does not name an accountable owner. Hint: Assign every reported gap or follow-up to a specific owner and retest.`,
        });
      }
    }
  }

  return issues;
}

function resolveInput(argv, root) {
  let fileArg = null;
  let textArg = null;
  for (let i = 0; i < argv.length;) {
    if (argv[i] === '--file' && argv[i + 1] !== undefined) {
      fileArg = argv[i + 1];
      i += 2;
    } else if (argv[i] === '--text' && argv[i + 1] !== undefined) {
      textArg = argv[i + 1];
      i += 2;
    } else if (argv[i] === '--root' && argv[i + 1] !== undefined) {
      root = resolve(argv[i + 1]);
      i += 2;
    } else if (!argv[i].startsWith('-') && !fileArg) {
      fileArg = argv[i++];
    } else {
      throw new Error('Usage: node tools/consistency/check-handoff.mjs [--file <path>] [--text <markdown>] [--root <dir>]');
    }
  }
  if (textArg !== null) {
    return { text: textArg, label: 'CLI --text', root };
  }
  if (fileArg !== null) {
    const abs = resolve(root, fileArg);
    if (!existsSync(abs)) {
      throw new Error(`${fileArg}:1 [OUT-02] Handoff file not found: ${fileArg}. Hint: Pass an existing Markdown handoff file path.`);
    }
    const rel = relative(root, abs).split(sep).join('/');
    return { text: readFileSync(abs, 'utf8'), label: rel.startsWith('..') ? fileArg : rel, root };
  }
  if (Object.hasOwn(process.env, 'HANDOFF_FILE') && process.env.HANDOFF_FILE) {
    const abs = resolve(root, process.env.HANDOFF_FILE);
    if (!existsSync(abs)) {
      throw new Error(`${process.env.HANDOFF_FILE}:1 [OUT-02] HANDOFF_FILE does not exist. Hint: Set HANDOFF_FILE to a valid report path.`);
    }
    return { text: readFileSync(abs, 'utf8'), label: process.env.HANDOFF_FILE, root };
  }
  if (Object.hasOwn(process.env, 'PR_BODY')) {
    return { text: process.env.PR_BODY ?? '', label: 'PR_BODY', root };
  }
  if (process.env.GITHUB_EVENT_NAME === 'pull_request' && process.env.GITHUB_EVENT_PATH && existsSync(process.env.GITHUB_EVENT_PATH)) {
    const payload = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
    return { text: payload.pull_request?.body ?? '', label: 'pull_request.body', root };
  }
  const fallback = resolve(root, defaultFixture);
  if (!existsSync(fallback)) {
    throw new Error(`${defaultFixture}:1 [OUT-02] No handoff input supplied and default fixture is missing. Hint: Pass --file <handoff.md> or set PR_BODY.`);
  }
  return { text: readFileSync(fallback, 'utf8'), label: defaultFixture, root };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { text, label } = resolveInput(process.argv.slice(2), defaultRoot);
    const issues = checkHandoffText(text, label);
    for (const issue of issues) {
      console.error(`${issue.file}:${issue.line} [${issue.rule}] ${issue.message}`);
    }
    if (issues.length > 0) {
      process.exitCode = 1;
    } else {
      console.log(`Handoff report check passed (${label}: 4 substantive [OUT-02] sections verified).`);
    }
  } catch (error) {
    const msg = String(error?.message || error);
    console.error(msg.includes('[OUT-02]') ? msg : `[OUT-02] ${msg}`);
    process.exitCode = 1;
  }
}
