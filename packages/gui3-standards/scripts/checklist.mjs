// The hosted guide and npm consumers read the same JSON. The Markdown ships in both archives.
import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';

const source = new URL('../contracts/pro-desktop-checklist.json', import.meta.url);
const guide = new URL('../docs/pro-desktop-checklist.md', import.meta.url);
const data = JSON.parse(await readFile(source, 'utf8'));
const groupIds = ['commands', 'density', 'layout', 'navigation', 'overlays', 'feedback', 'input', 'resizing', 'accessibility', 'pages', 'aesthetics'];
assert.deepEqual(data.groups.map(group => group.id), groupIds);
assert.equal(data.version, 1, 'checklist schema');
const itemIds = new Set();
const lines = [
  '# ' + data.title,
  '',
  'Use these checks when reviewing an engineering editor, tree, table, inspector or trace. Start with a populated workspace and one real task. Record the affected view, input device, pane width, steps and observed result against the item’s linked title or ID. A review can pass, need a change, or record a specific exception and its equivalent route.',
  '',
  'Values are CSS pixels. Triplets are Compact / Comfortable / Touch; the Inside pages group uses the opt-in Dense content density described in [Inside-page desktop standard](inside-pages.md). Content density, Activity Bar geometry and tab height are independent choices. Each verification below is a test for the consuming product. The release evidence identifies which tests ran on the reference.',
  '',
  '[Workbench geometry](workbench-standard.md) · [Code-OSS source measurements](host-baseline.md) · [Control states](control-states.md) · [Verification evidence](verification.md)',
  ''
];
const cell = text => text.replaceAll('|', '\\|').replaceAll('\n', ' ');
for (const group of data.groups) {
  assert.ok(group.title && group.items.length, group.id);
  lines.push('## ' + group.title, '', '| Avoid | Prefer | Verify |', '| --- | --- | --- |');
  for (const item of group.items) {
    assert.match(item.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(!itemIds.has(item.id), 'Repeated item ID ' + item.id);
    itemIds.add(item.id);
    for (const field of ['title', 'avoid', 'prefer', 'verify']) {
      assert.ok(typeof item[field] === 'string' && item[field].trim(), item.id + ' missing ' + field);
    }
    const exception = item.exception ? '<br><br>**Exception** · ' + cell(item.exception) : '';
    lines.push('| <a id="' + item.id + '"></a>**[' + cell(item.title) + '](#' + item.id + ')**<br>' + cell(item.avoid) + ' | ' + cell(item.prefer) + exception + ' | ' + cell(item.verify) + ' |');
  }
  lines.push('');
}
lines.push('## Source guidance', '',
  'For the compact table breakpoints and Atlas placements, use the GUI3 contract. The external sources below inform command scope, hierarchy, input and accessibility. The 44 px Touch target is a GUI3 density choice. The WCAG 2.2 minimum target criterion uses 24 × 24 CSS px and specific exceptions. [GUI3 geometry and command map](../contracts/workbench.json) · [GUI3 studio reference decisions](studio-references.md)', '');
for (const reference of data.references) {
  assert.equal(new URL(reference.url).protocol, 'https:');
  lines.push('- [' + reference.title + '](' + reference.url + ')');
}
const markdown = lines.join('\n') + '\n';
if (process.argv.includes('--write')) {
  await writeFile(guide, markdown);
} else {
  assert.equal(await readFile(guide, 'utf8'), markdown, 'Guide differs from the JSON source. Run node scripts/checklist.mjs --write.');
}
console.log(itemIds.size + ' desktop review checks verified across ' + data.groups.length + ' groups.');
