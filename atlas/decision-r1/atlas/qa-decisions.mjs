import assert from "node:assert/strict";
import {getManifest} from "./qa-shell.mjs";
import {noPageOverflow, scan} from "./qa-matrix.mjs";

function action(page, name) {
  return page.getByRole("link", {name, exact: true}).or(page.getByRole("button", {name, exact: true}));
}

function linkTo(page, hash) {
  return page.locator('a[href="' + hash + '"]');
}

async function atHeading(page, title) {
  await page.getByRole("heading", {name: title, exact: true}).first().waitFor();
}

async function confirmHash(page, hash) {
  await page.waitForFunction(value => location.hash === value, hash);
}

async function verifyBranches(page, file, tree, steps) {
  let traversals = 0;
  for (const question of tree.questions) {
    const from = question.id === tree.root ? "#decisions" : "#decision=" + question.id;
    for (const choice of question.options) {
      await page.goto(file + from);
      await atHeading(page, question.title);
      const target = "#decision=" + choice.to;
      const choiceLink = linkTo(page, target).filter({hasText: choice.label});
      assert.equal(await choiceLink.count(), 1, question.id + " decision link for " + choice.label);
      await choiceLink.click();
      await confirmHash(page, target);
      await atHeading(page, steps.get(choice.to).title);
      traversals++;
    }
  }
  return traversals;
}

async function verifyResults(page, file, tree, cases, nodes) {
  let direct = 0, related = 0, acceptance = 0, container = 0;
  for (const result of tree.results) {
    await page.goto(file + "#decision=" + result.id);
    await atHeading(page, result.title);
    await page.getByText(result.reason, {exact: true}).first().waitFor();
    for (const id of result.packages) {
      assert.ok(await linkTo(page, "#package=" + id).first().isVisible(), result.id + " must identify " + id);
    }
    if (result.containerReview) {
      const review = nodes.find(node => node.id === result.packages[0]).review;
      const scenario = review.scenarios.find(item => item.id === result.containerReview);
      const link = page.getByRole("link", {name: scenario.label, exact: true});
      assert.ok(await link.isVisible());
      assert.equal(await link.getAttribute("href"), review.file + "#" + scenario.id);
    }
    if (result.exampleKind === "container") {
      assert.ok(result.containerReview);
      container++;
      continue;
    }
    if (!result.scenarioId) {
      assert.equal(result.exampleKind, "acceptance");
      assert.equal(await page.locator('a[href^="#case="]').count(), 0, result.id + " cannot imply a runnable host test");
      acceptance++;
      continue;
    }
    const hash = "#case=" + result.scenarioId;
    await linkTo(page, hash).first().click();
    await confirmHash(page, hash);
    await atHeading(page, cases.get(result.scenarioId).title);
    await page.getByTestId("scenario-fixture").waitFor();
    if (result.exampleKind === "direct") direct++;
    else {
      assert.equal(result.exampleKind, "related");
      related++;
    }
  }
  return {direct, related, acceptance, container};
}

async function verifyPackageDirectory(page, file, nodes, cases) {
  for (const node of nodes) {
    await page.goto(file + "#packages");
    await linkTo(page, "#package=" + node.id).first().click();
    await confirmHash(page, "#package=" + node.id);
    await page.getByText(node.acceptance.expected, {exact: true}).first().waitFor();
    await page.getByText(node.acceptance.task, {exact: true}).first().waitFor();
    await page.getByText(node.acceptance.evidence, {exact: true}).first().waitFor();
    const content = await page.locator("main").innerText();
    assert.ok(content.includes(node.name), node.id + " canonical package name");
    assert.ok(content.toLowerCase().includes(node.status), node.id + " directory must show " + node.status);
    if (node.version) assert.ok(content.includes(node.version), node.id + " directory must show its package version");
    if (node.npm) {
      for (const [pkg, range] of Object.entries({...node.npm.dependencies, ...node.npm.peerDependencies})) {
        assert.ok(content.includes(pkg + " " + range), node.id + " must show its installed dependency range for " + pkg);
      }
      for (const name of node.npm.optionalPeers) {
        assert.ok(content.includes(name + " " + node.npm.peerDependencies[name] + " (optional)"), node.id + " optional peer " + name);
      }
    }
    const urls = await page.getByRole("link").evaluateAll(links => links.map(a => a.getAttribute("href")));
    assert.ok(urls.includes(node.sourceUrl), node.id + " must link the actual package plan or release evidence");
    if (node.artifactUrl) assert.ok(urls.includes(node.artifactUrl), node.id + " must link its available artifact");
    if (node.review) {
      for (const scenario of node.review.scenarios) assert.ok(urls.includes(node.review.file + "#" + scenario.id));
      assert.ok(urls.includes(node.review.historicalUrl));
    }
    if (node.acceptance.scenarioId) {
      await linkTo(page, "#case=" + node.acceptance.scenarioId).first().click();
      await atHeading(page, cases.get(node.acceptance.scenarioId).title);
      await page.getByTestId("scenario-fixture").waitFor();
    }
  }
}

async function verifyDecisionNavigation(page, file, tree, steps, nodes) {
  const root = steps.get(tree.root);
  await page.goto(file + "#decisions");
  await atHeading(page, root.title);
  const choice = root.options[0], branch = steps.get(choice.to);
  const keyboardChoice = linkTo(page, "#decision=" + choice.to).filter({hasText: choice.label});
  await keyboardChoice.focus();
  await keyboardChoice.press("Enter");
  await atHeading(page, branch.title);
  await action(page, "Back one step").click();
  await atHeading(page, root.title);
  await keyboardChoice.click();
  await atHeading(page, branch.title);
  const child = branch.options[0];
  await linkTo(page, "#decision=" + child.to).filter({hasText: child.label}).click();
  await atHeading(page, steps.get(child.to).title);
  await action(page, "Start over").click();
  await atHeading(page, root.title);
  await page.goBack();
  await atHeading(page, steps.get(child.to).title);
  await page.goForward();
  await atHeading(page, root.title);

  await page.setViewportSize({width: 320, height: 840});
  const scans = [];
  for (const [url, expected] of [
    ["#decisions", () => atHeading(page, root.title)],
    ["#decision=" + tree.results[0].id, () => atHeading(page, tree.results[0].title)],
    ["#packages", () => linkTo(page, "#package=N06").first().waitFor()],
    ["#package=N06", () => page.getByText(nodes.find(n => n.id === "N06").acceptance.expected, {exact: true}).first().waitFor()],
  ]) {
    await page.goto(file + url);
    await expected();
    await noPageOverflow(page, url + " at 320 px");
    scans.push(await scan(page, url + " decision view at 320 px"));
  }
  return scans;
}

async function verifyJourneys(page, file, journeys, cases, nodes) {
  await page.goto(file + "#decisions");
  await page.getByText("Cross-package scenarios", {exact: true}).click();
  const selector = page.getByLabel("Review journey", {exact: true});
  const steps = page.getByTestId("journey-step");
  let total = 0;
  for (const journey of journeys) {
    await selector.selectOption({label: journey.title});
    await page.getByText(journey.outcome, {exact: true}).waitFor();
    assert.equal(await steps.count(), journey.steps.length, journey.id + " visible steps");
    for (const [index, step] of journey.steps.entries()) {
      const item = steps.nth(index);
      const link = item.getByRole("link", {name: step.link, exact: true});
      const [kind, id] = step.target.split("=");
      assert.equal(await link.getAttribute("href"), "#" + step.target);
      assert.ok(await item.getByText(step.check, {exact: true}).isVisible(), journey.id + " acceptance criterion");
      const [destination] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
      try {
        if (kind === "case") {
          await atHeading(destination, cases.get(id).title);
          await destination.getByTestId("scenario-fixture").waitFor();
        } else {
          const node = nodes.find(entry => entry.id === id);
          await destination.getByText(node.acceptance.expected, {exact: true}).waitFor();
        }
        await confirmHash(destination, "#" + step.target);
      } finally {
        await destination.close();
      }
      assert.equal(await selector.inputValue(), journey.id, "Opening a step must keep the active journey");
      total++;
    }
  }
  return total;
}

export async function verifyDecisions(page) {
  const manifest = await getManifest(page);
  const {decisions, packageMatrix} = manifest;
  const steps = new Map([...decisions.questions, ...decisions.results].map(step => [step.id, step]));
  const cases = new Map(manifest.scenarios.map(item => [item.id, item]));
  const file = page.url().split("#")[0];
  await action(page, "Decision tree").click();
  await confirmHash(page, "#decisions");
  await atHeading(page, steps.get(decisions.root).title);
  const traversals = await verifyBranches(page, file, decisions, steps);
  const evidence = await verifyResults(page, file, decisions, cases, packageMatrix.nodes);
  await verifyPackageDirectory(page, file, packageMatrix.nodes, cases);
  const journeySteps = await verifyJourneys(page, file, manifest.journeys, cases, packageMatrix.nodes);
  const scans = await verifyDecisionNavigation(page, file, decisions, steps, packageMatrix.nodes);
  return {questions: decisions.questions.length, choicesExercised: traversals, results: decisions.results.length,
    evidence, journeys: manifest.journeys.length, journeySteps, packageDetails: packageMatrix.nodes.length, axeScans: scans.length, scans};
}
