// Compare every registry recipe's runnable code with what the Charts Atlas renders for it (keyboard only).
// Usage: node recipe-check.mjs <atlas.html | chooser.html> <registry.json> [route] [browser]
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {launch, freshContext, tabTo} from './lib.mjs';
const [file, registryPath, route = '', engine = 'chromium'] = process.argv.slice(2);
const registry = JSON.parse(await readFile(registryPath, 'utf8'));
const norm = s => (s ?? '').replace(/\s+/g, ' ').trim();
const {browser, version, blocked} = await launch(engine);
if (!browser) { console.log(JSON.stringify({engine, blocked})); process.exit(0); }
const out = {engine, version, recipes: []};
const {context, page, log} = await freshContext(browser);
try {
  await page.goto(pathToFileURL(file).href + route);
  for (const node of registry.decisionTree) {
    const recipe = registry.recipes.find(r => r.name === node.recipe);
    const files = typeof recipe.files === 'string' ? JSON.parse(recipe.files) : recipe.files;
    const tree = page.getByRole('button', {name: 'Decision Tree', exact: true});
    await tabTo(page, tree); await page.keyboard.press('Enter');
    const open = page.getByRole('button', {name: new RegExp(`^Open ${node.component} for `)});
    const {presses} = await tabTo(page, open.first());
    await page.keyboard.press('Enter');
    await page.locator('.gui3-chart-card').first().waitFor();
    const shown = norm(await page.locator('[aria-label="Runnable copy-code"] code, region code').first().textContent().catch(() => null)
      ?? await page.locator('code').last().textContent());
    const codes = await page.locator('code').allTextContents();
    const match = codes.map(norm).includes(norm(files[0].content));
    out.recipes.push({id: node.id, recipe: node.recipe, component: node.component, tabPresses: presses, cards: await page.locator('.gui3-chart-card').count(),
      codeMatchesRegistry: match, registryFile: files[0].path});
  }
  out.log = {external: log.external, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors};
} finally { await context.close(); await browser.close(); }
console.log(JSON.stringify(out, null, 1));
