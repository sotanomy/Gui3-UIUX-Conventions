import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

function action(page, name) {
  return page.getByRole('button', {name, exact: true}).or(page.getByRole('link', {name, exact: true}));
}

export async function getManifest(page) {
  const manifest = JSON.parse(await page.locator('#atlas-manifest').textContent());
  assert.ok(manifest.scenarios.length > 0, 'manifest must expose the published gallery');
  assert.equal(new Set(manifest.scenarios.map(item => item.id)).size, manifest.scenarios.length, 'duplicate scenario IDs');
  assert.equal(new Set(manifest.controls).size, 18, 'all N06 public controls');
  assert.equal(new Set(manifest.applications.map(app => app.name)).size, 39, '39 distinct named product references');
  assert.equal(manifest.applications.length, 39);
  return manifest;
}

async function waitForScenario(page, scenario) {
  await page.waitForFunction(id => location.hash === '#case=' + id, scenario.id);
  await page.getByRole('heading', {name: scenario.title, exact: true, level: 2}).waitFor();
  const fixture = page.getByTestId('scenario-fixture');
  await fixture.waitFor();
  const count = await fixture.locator('[class*="gui3-"]').count();
  assert.ok(count > 0, scenario.id + ' must mount a GUI3 control inside the live fixture');
}

async function openAtlas(page) {
  await action(page, 'Application Atlas').click();
  await page.getByLabel('Search applications', {exact: true}).waitFor();
}

async function verifyApplicationLinks(page, manifest) {
  await openAtlas(page);
  const search = page.getByLabel('Search applications', {exact: true});
  const family = page.getByLabel('Application family', {exact: true});
  const [first, last] = [manifest.applications[0], manifest.applications.at(-1)];
  await search.fill('nonexistent reference search');
  assert.equal(await page.getByRole('link', {name: /^Source for /}).count(), 0);
  await search.fill(first.name);
  await action(page, 'Open scenario for ' + first.name).waitFor();
  await search.fill('');
  await family.selectOption({label: last.family});
  assert.equal(await page.getByRole('link', {name: /^Source for /}).count(),
    manifest.applications.filter(app => app.family === last.family).length, 'reference family filter');
  await family.selectOption('');

  for (const app of manifest.applications) {
    const source = page.getByRole('link', {name: 'Source for ' + app.name, exact: true});
    assert.equal(await source.getAttribute('href'), app.url, app.name + ' must retain the cited source URL');
    assert.match(app.url, /^https?:\/\//, app.name + ' source must be a public web link');
    const article = page.getByRole('article').filter({has: source});
    assert.ok((await article.innerText()).includes(app.observation), app.name + ' documented observation');
    assert.ok((await article.innerText()).includes(app.transfer), app.name + ' GUI3 design decision');
    const target = manifest.scenarios.find(item => item.id === app.scenarioId);
    assert.ok(target, app.name + ' maps to an existing demo');
    await action(page, 'Open scenario for ' + app.name).click();
    await waitForScenario(page, target);
    const origin = page.getByRole('region',{name:'Scenario workspace'});
    await origin.getByText(app.name,{exact:true}).first().waitFor();
    await origin.getByText(app.transfer,{exact:true}).waitFor();
    await action(page, 'Back to Application Atlas').click();
    await search.waitFor();
    await page.waitForFunction(name => document.activeElement?.getAttribute('aria-label') === 'Open scenario for ' + name, app.name);
  }
}

async function verifyNavigation(page, open, manifest) {
  const [first, second] = manifest.scenarios;
  await open(first.id);
  await action(page, 'Next scenario').click();
  await waitForScenario(page, second);
  await page.goBack();
  await waitForScenario(page, first);
  await page.goForward();
  await waitForScenario(page, second);
  await action(page, 'Previous scenario').click();
  await waitForScenario(page, first);

  const search = page.getByLabel('Search scenarios', {exact: true});
  await search.fill(first.title);
  const groupFilter = page.getByLabel('Scenario group', {exact: true});
  const controlFilter = page.getByLabel('Control filter', {exact: true});
  await groupFilter.selectOption({label: first.group});
  await controlFilter.selectOption({label: first.controls[0]});
  const listing = page.getByRole('complementary', {name: 'Scenario browser'});
  const match = listing.locator('a[href="#case='+first.id+'"]').filter({hasText:first.title});
  await match.focus();
  await page.keyboard.press('Enter');
  await waitForScenario(page, first);
  await search.fill('No matching scenario 987qz');
  await listing.getByText('No matching scenarios.').waitFor();
  assert.equal(await listing.getByRole('link').count(), 0, 'search clears the scenario listing');
  await search.fill('');
  await groupFilter.selectOption('');
  await controlFilter.selectOption('');
}

async function verifyReviews(page, open, manifest) {
  const [first, second] = manifest.scenarios;
  const status = page.getByRole('combobox', {name:'Review status',exact:true});
  const notes = page.getByRole('textbox', {name:'Review notes',exact:true});
  const firstNote = 'Keep the command available from the toolbar.';
  const secondNote = 'Recheck the inspector at touch density.';
  await open(first.id);
  await waitForScenario(page, first);
  await status.selectOption('pass');
  await notes.fill(firstNote);
  await action(page, 'Reset scenario').click();
  assert.equal(await status.inputValue(), 'pass', 'Reset scenario must keep review status');
  assert.equal(await notes.inputValue(), firstNote, 'Reset scenario must keep review notes');
  await open(second.id);
  await waitForScenario(page, second);
  await status.selectOption('issue');
  await notes.fill(secondNote);
  await page.reload();
  await waitForScenario(page, second);
  assert.equal(await status.inputValue(), 'issue');
  assert.equal(await notes.inputValue(), secondNote);
  await open(first.id);
  await waitForScenario(page, first);
  assert.equal(await status.inputValue(), 'pass');
  assert.equal(await notes.inputValue(), firstNote);
  const statusFilter = page.getByRole('combobox', {name:'Review filter',exact:true});
  const listing = page.getByRole('complementary',{name:'Scenario browser'});
  for (const [state,scenario] of [['pass',first],['issue',second]]) {
    await statusFilter.selectOption(state);
    assert.equal(await listing.getByRole('link').count(), 1, state+' filters to the reviewed case');
    assert.equal(await listing.getByRole('link').getAttribute('href'), '#case='+scenario.id);
  }
  await statusFilter.selectOption('');
  const [download] = await Promise.all([
    page.waitForEvent('download'), action(page, 'Export reviews').click()
  ]);
  const result = JSON.parse(await readFile(await download.path(), 'utf8'));
  assert.equal(result.schemaVersion, 1);
  assert.deepEqual(result.package, {name:manifest.package,version:manifest.version});
  const viewport = page.viewportSize();
  assert.deepEqual(result.reviews.map(item=>item.scenarioId).sort(), manifest.scenarios.map(item=>item.id).sort());
  for (const [scenario, expectedStatus, expectedNotes] of [[first,'pass',firstNote],[second,'issue',secondNote]]) {
    const item = result.reviews.find(row => row.scenarioId === scenario.id);
    assert.equal(item.title, scenario.title);
    assert.equal(item.status, expectedStatus);
    assert.equal(item.notes, expectedNotes);
    assert.equal(item.context.theme, 'light');
    assert.equal(item.context.density, 'compact');
    assert.equal(item.context.requestedFixtureWidth, 'auto');
    assert.equal(item.context.direction, 'ltr');
    assert.deepEqual(item.context.viewport, viewport);
    assert.ok(item.context.actualFixtureWidth > 0 && item.context.actualFixtureWidth <= viewport.width);
    assert.ok(!Number.isNaN(Date.parse(item.updatedAt)), scenario.id + ' has a persisted review timestamp');
  }
  const unreviewed = result.reviews.find(row => ![first.id,second.id].includes(row.scenarioId));
  assert.equal(unreviewed.status, 'needs-review');
  assert.equal(unreviewed.notes, '');
}

export async function verifyShell(page, open) {
  const manifest = await getManifest(page);
  for (const scenario of manifest.scenarios) {
    await open(scenario.id);
    await waitForScenario(page, scenario);
    assert.ok(scenario.controls.length, scenario.id + ' declares participating controls');
    for (const control of scenario.controls) assert.ok(manifest.controls.includes(control), scenario.id + ': ' + control);
  }
  await verifyNavigation(page, open, manifest);
  await verifyReviews(page, open, manifest);
  await verifyApplicationLinks(page, manifest);
  return {mounted: manifest.scenarios.length, referenceRoutes: manifest.applications.length, reviewExportRows: manifest.scenarios.length};
}
