import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const readJSON = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

function distinctById(items, label) {
  const byId = new Map(items.map(item => [item.id, item]));
  assert.equal(byId.size, items.length, "Duplicate " + label + " IDs");
  return byId;
}

function checkUrl(value, subject) {
  assert.equal(new URL(value).protocol, "https:", subject + " must have an HTTPS source");
}

async function validatePackageMatrix(matrix, scenarioIds) {
  const nodes = distinctById(matrix.nodes, "package node");
  const expected = Array.from({length: 17}, (_, index) => "N" + String(index).padStart(2, "0"));
  assert.deepEqual([...nodes.keys()].sort(), expected, "The directory must cover N00–N16 exactly once");
  for (const node of nodes.values()) {
    assert.match(node.name, /^@gui3\/[a-z0-9-]+$/, node.id + " requires its canonical package name");
    assert.ok(["released", "candidate", "reference", "planned"].includes(node.status), node.id + " status");
    assert.ok(node.title && node.summary, node.id + " requires a meaningful title and scope");
    assert.ok(node.acceptance.task && node.acceptance.expected && node.acceptance.evidence, node.id + " acceptance contract");
    if (node.status === "planned") assert.equal(node.version, null, node.id + " must not announce a planned release");
    checkUrl(node.sourceUrl, node.id);
    checkUrl(node.manifestUrl, node.id);
    if (node.artifactUrl) checkUrl(node.artifactUrl, node.id);
    if (node.review) {
      assert.equal(node.review.file, "n07-container-atlas.html");
      distinctById(node.review.scenarios, "container review");
      checkUrl(node.review.historicalUrl, node.id);
    }
    if (node.acceptance.scenarioId) assert.ok(scenarioIds.has(node.acceptance.scenarioId), node.id + " links to an unknown scenario");
    for (const kind of ["runtime", "peer", "dev"]) {
      assert.ok(Array.isArray(node.dependencies[kind]), node.id + " missing " + kind + " dependencies");
      for (const id of node.dependencies[kind]) assert.ok(id !== node.id && nodes.has(id), node.id + " invalid dependency " + id);
    }
  }

  // Compare against the files installed from this consumer's local archives.
  // The node graph and the published npm peer metadata describe different contracts.
  const consumer = await readJSON("./package.json");
  const dependencies = {...consumer.dependencies, ...consumer.devDependencies};
  for (const [name, spec] of Object.entries(dependencies).filter(([name]) => name.startsWith("@gui3/"))) {
    assert.match(spec, /^file:vendor\//, name + " must be tested as a packed artifact");
    const path = "./node_modules/" + name + "/";
    const pkg = await readJSON(path + "package.json");
    const graph = await readJSON(path + "node.graph.json");
    const node = nodes.get(graph.id);
    assert.ok(node && node.name === pkg.name, name + " directory identity differs from the installed package");
    assert.equal(pkg.version, node.version, name + " installed version differs from the decision directory");
    assert.equal(node.npm.name, pkg.name);
    assert.equal(node.npm.version, pkg.version);
    assert.deepEqual(node.npm.dependencies, pkg.dependencies || {}, name + " npm dependencies differ from its archive");
    assert.deepEqual(node.npm.peerDependencies, pkg.peerDependencies || {}, name + " npm peers differ from its archive");
    const optionalPeers = Object.entries(pkg.peerDependenciesMeta || {}).filter(([, peer]) => peer.optional).map(([id]) => id);
    assert.deepEqual([...node.npm.optionalPeers].sort(), optionalPeers.sort(), name + " optional npm peers differ from its archive");
    for (const kind of ["runtime", "peer", "dev"]) {
      assert.deepEqual([...new Set(node.dependencies[kind])].sort(), [...graph.links[kind]].sort(), name + " " + kind + " graph differs from its archive");
    }
  }
  for (const reference of matrix.references) {
    assert.ok(reference.title && reference.version, "Each published reference must identify its own version");
    checkUrl(reference.url, reference.title);
  }
  return nodes;
}

export async function decisionManifest(manifest) {
  const [decisions, packageMatrix] = await Promise.all([
    readJSON("./src/decisions/decision-tree.json"),
    readJSON("./src/decisions/package-matrix.json"),
  ]);
  const cases = new Map(manifest.scenarios.map(item => [item.id, item]));
  const packages = await validatePackageMatrix(packageMatrix, cases);
  for (const journey of distinctById(manifest.journeys, "review journey").values()) {
    assert.ok(journey.title && journey.outcome && journey.steps.length > 1, journey.id + " must describe a cross-package review");
    assert.ok(journey.owners.length >= 2 && journey.owners.every(id => packages.has(id)), journey.id + " must list its package owners");
    assert.equal(new Set(journey.steps.map(step => step.target)).size, journey.steps.length, journey.id + " has a repeated destination");
    for (const step of journey.steps) {
      const [kind, id] = step.target.split("=");
      assert.ok(kind === "case" ? cases.has(id) : kind === "package" && packages.has(id), journey.id + " unknown destination " + step.target);
      assert.ok(step.link && step.check, journey.id + " requires a named step and review criterion");
    }
  }
  const steps = distinctById([...decisions.questions, ...decisions.results], "decision");
  const reached = new Set(), visiting = new Set();
  function visit(id) {
    assert.ok(steps.has(id), "Unknown decision step " + id);
    assert.ok(!visiting.has(id), "Decision cycle at " + id);
    if (reached.has(id)) return;
    visiting.add(id);
    const step = steps.get(id);
    assert.ok(step.title, id + " lacks a heading");
    if (step.options) {
      assert.ok(step.options.length >= 2, id + " needs alternate choices");
      assert.equal(new Set(step.options.map(option => option.label)).size, step.options.length, id + " has duplicate choice labels");
      for (const option of step.options) {
        assert.ok(option.label.trim(), id + " has a blank choice");
        visit(option.to);
      }
    }
    visiting.delete(id);
    reached.add(id);
  }
  visit(decisions.root);
  assert.equal(reached.size, steps.size, "Unreachable decision steps");
  const routedPackages = new Set(), demonstratedControls = new Set();
  for (const result of decisions.results) {
    assert.ok(result.reason && result.packages.length, result.id + " requires an owner and rationale");
    for (const id of result.packages) {
      assert.ok(packages.has(id), result.id + " references unknown package " + id);
      routedPackages.add(id);
    }
    if (result.scenarioId) assert.ok(cases.has(result.scenarioId), result.id + " scenario is missing");
    if (result.containerReview) {
      const review = packages.get(result.packages[0]).review;
      assert.ok(review?.scenarios.some(item => item.id === result.containerReview), result.id + " has no N07 scenario");
    }
    for (const control of result.controls || []) {
      assert.ok(manifest.controls.includes(control), result.id + " uses unknown control " + control);
      if (cases.get(result.scenarioId)?.controls.includes(control)) demonstratedControls.add(control);
    }
  }
  assert.deepEqual([...routedPackages].sort(), [...packages.keys()].sort(), "Every package must be reachable from a decision result");
  assert.deepEqual([...demonstratedControls].sort(), [...manifest.controls].sort(), "Every primitive must have a matching recommended fixture");
  return {decisions, packageMatrix};
}
