const directive = /^(?:@ts-(?:ignore|nocheck|expect-error)\b|(?:eslint|stylelint)-disable(?:-next-line|-line)?\b|biome-ignore\b)/;
const override = /(?:^|\s)@consistency-override\(([A-Z][A-Z0-9]*-\d+), ([A-Z][A-Z0-9]*-\d+|#\d+)\):[ \t]+(\S.*)$/;
export const quickSuppressionPattern = /(?:@ts-(?:ignore|nocheck|expect-error)|(?:eslint|stylelint)-disable|biome-ignore)/;

// Inspect comments, so a quoted fixture or an emitted diagnostic is not a directive.
function commentLines(source, css) {
  let quote = '', block = false;
  return source.split(/\r?\n/).map(line => {
    const result = [];
    for (let i = 0; i < line.length;) {
      if (block) {
        const end = line.indexOf('*/', i);
        result.push(line.slice(i, end < 0 ? undefined : end));
        if (end < 0) break;
        block = false;
        i = end + 2;
      } else if (quote) {
        if (line[i] === '\\') { i += 2; continue; }
        if (line[i] === quote) quote = '';
        i++;
      } else if (line.startsWith('/*', i)) {
        block = true;
        i += 2;
      } else if (!css && line.startsWith('//', i)) {
        result.push(line.slice(i + 2));
        break;
      } else {
        if (line[i] === '"' || line[i] === "'" || (!css && line[i] === '`')) quote = line[i];
        i++;
      }
    }
    if (quote !== '`' && !line.endsWith('\\')) quote = '';
    return result.map(s => s.trim().replace(/^\*\s*|^\/\s*(?=@ts-)/, ''));
  });
}

// One context line on each side lets us recheck a suppression whose marker
// was removed or separated, without policing untouched legacy directives.
export function changedLines(patch) {
  const lines = new Set();
  let next = 0, precedingMarker = false, checkNextContext = false;
  for (const line of patch.split('\n')) {
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      next = Number(hunk[1]);
      precedingMarker = checkNextContext = false;
    } else if (next && line.startsWith('+')) {
      lines.add(next++);
      if (precedingMarker) checkNextContext = true;
    } else if (next && line.startsWith('-')) {
      if (line.includes('@consistency-override(')) checkNextContext = true;
    } else if (next && line.startsWith(' ')) {
      if (checkNextContext) lines.add(next);
      precedingMarker = line.includes('@consistency-override(');
      checkNextContext = false;
      next++;
    }
  }
  return lines;
}

export function suppressionIssues(path, source, lines, knownIds) {
  if (!quickSuppressionPattern.test(source)) return [];
  const comments = commentLines(source, /\.css$/i.test(path));
  const issues = [];
  for (const [index, segments] of comments.entries()) {
    if (lines && !lines.has(index + 1)) continue;
    if (!segments.some(value => directive.test(value))) continue;
    const candidates = [...(comments[index - 1] || []), ...segments];
    const valid = candidates.some(value => {
      const marker = value.match(override);
      return marker && knownIds.has(marker[1]);
    });
    if (!valid) {
      issues.push(
        path + ':' + (index + 1) +
        ' [SAFE-02] A suppression needs a known rule, ticket and reason in an adjacent @consistency-override comment. ' +
        'Hint: Precede with "// @consistency-override(RULE-ID, GUI3-123): <reason>" (or CSS /* @consistency-override(...) */).'
      );
    }
  }
  return issues;
}

export function extractOverrideLedger(path, source, knownIds) {
  if (!source.includes('@consistency-override')) return [];
  const comments = commentLines(source, /\.css$/i.test(path));
  const entries = [];
  for (const [index, segments] of comments.entries()) {
    for (const seg of segments) {
      const marker = seg.match(override);
      if (marker) {
        entries.push({
          path,
          line: index + 1,
          ruleId: marker[1],
          ticket: marker[2],
          reason: marker[3].trim(),
          knownRule: knownIds ? knownIds.has(marker[1]) : true,
        });
      }
    }
  }
  return entries;
}
