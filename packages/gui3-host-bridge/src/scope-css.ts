// `.gui3-root` PostCSS-style scoper: prefixes every selector of a stylesheet so GUI3 CSS never leaks into the Code-OSS
// workbench. :root/html/body map to the scope itself; @media/@supports/@container recurse; @keyframes/@font-face stay.
export function scopeCss(css: string, scope = ".gui3-root"): string {
  let out = "", i = 0;
  const scopeSelector = (selector: string) => selector.split(",").map(part => {
    const s = part.trim();
    if (!s) return s;
    if (s.startsWith(scope)) return s;
    if (/^(?::root|html|body)\b/.test(s)) return s.replace(/^(?::root|html|body)/, scope);
    return `${scope} ${s}`;
  }).join(", ");
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open < 0) { out += css.slice(i); break; }
    const head = css.slice(i, open);
    const prelude = head.replace(/\/\*[\s\S]*?\*\//g, "").trim();
    // Find the matching close brace.
    let depth = 1, j = open + 1;
    while (j < css.length && depth > 0) { if (css[j] === "{") depth++; else if (css[j] === "}") depth--; j++; }
    const body = css.slice(open + 1, j - 1);
    const lead = head.slice(0, head.length - head.trimStart().length);
    if (/^@(?:media|supports|container|layer)\b/.test(prelude)) out += `${lead}${prelude} {${scopeCss(body, scope)}}`;
    else if (prelude.startsWith("@")) out += `${lead}${prelude} {${body}}`;
    else out += `${lead}${scopeSelector(prelude)} {${body}}`;
    i = j;
  }
  return out;
}

/** PostCSS plugin shape (`postcss([gui3Scope()])`) for hosts that already run PostCSS. */
export function gui3Scope(scope = ".gui3-root") {
  return { postcssPlugin: "gui3-root-scope", Once(root: { toString(): string; removeAll(): void; append(css: string): void }) { const css = root.toString(); root.removeAll(); root.append(scopeCss(css, scope)); } };
}
