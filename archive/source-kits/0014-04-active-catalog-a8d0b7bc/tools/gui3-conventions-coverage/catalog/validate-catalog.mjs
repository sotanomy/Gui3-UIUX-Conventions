#!/usr/bin/env node
/**
 * Deterministic, zero-dependency validator for tools/gui3-conventions-coverage/catalog/
 * and tools/gui3-conventions-coverage/fixtures/contracts/ (schemaVersion 1.1.0).
 * Compatible with Node.js >=18 and Node.js 24 LTS on Linux, macOS, and Windows PowerShell,
 * including symlinked / npm-bin-linked CLI invocations (closes F-03-001).
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../../..');
const toolRoot = resolve(here, '..');
const fixturesRoot = join(toolRoot, 'fixtures/contracts');

const sha256Bytes = (buf) => createHash('sha256').update(buf).digest('hex');
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort(compare)
        .map((k) => [k, canonical(value[k])]),
    );
  }
  return value;
}
const hashCanonical = (value) =>
  createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

export function validateAgainstSchema(schema, value, path = '$') {
  if (schema.const !== undefined) {
    assert.deepEqual(
      value,
      schema.const,
      `${path}: expected const ${JSON.stringify(schema.const)}, got ${JSON.stringify(value)}`,
    );
  }
  if (schema.enum !== undefined) {
    assert.ok(
      schema.enum.some((item) => JSON.stringify(item) === JSON.stringify(value)),
      `${path}: ${JSON.stringify(value)} not in enum ${JSON.stringify(schema.enum)}`,
    );
  }
  if (schema.oneOf !== undefined) {
    const matches = schema.oneOf.filter((sub) => {
      try {
        validateAgainstSchema(sub, value, path);
        return true;
      } catch {
        return false;
      }
    });
    assert.equal(
      matches.length,
      1,
      `${path}: expected exactly 1 oneOf branch match, got ${matches.length}`,
    );
  }
  if (schema.anyOf !== undefined) {
    const matchedAny = schema.anyOf.some((sub) => {
      try {
        validateAgainstSchema(sub, value, path);
        return true;
      } catch {
        return false;
      }
    });
    assert.ok(matchedAny, `${path}: value matched 0 anyOf branches`);
  }
  if (schema.not !== undefined) {
    let passedNot = false;
    try {
      validateAgainstSchema(schema.not, value, path);
      passedNot = true;
    } catch {
      passedNot = false;
    }
    assert.equal(passedNot, false, `${path}: value matched forbidden 'not' schema`);
  }
  if (schema.type !== undefined) {
    if (schema.type === 'null') assert.equal(value, null, `${path}: expected null`);
    else if (schema.type === 'array') assert.ok(Array.isArray(value), `${path}: expected array`);
    else if (schema.type === 'integer') assert.ok(Number.isInteger(value), `${path}: expected integer`);
    else if (schema.type === 'object') {
      assert.ok(
        value !== null && typeof value === 'object' && !Array.isArray(value),
        `${path}: expected object`,
      );
    } else assert.equal(typeof value, schema.type, `${path}: expected ${schema.type}`);
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined) {
      assert.ok(value.length >= schema.minLength, `${path}: string shorter than ${schema.minLength}`);
    }
    if (schema.pattern !== undefined) {
      assert.match(value, new RegExp(schema.pattern), `${path}: string failed pattern ${schema.pattern}`);
    }
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined) assert.ok(value >= schema.minimum, `${path}: ${value} < minimum ${schema.minimum}`);
    if (schema.maximum !== undefined) assert.ok(value <= schema.maximum, `${path}: ${value} > maximum ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined) {
      assert.ok(value.length >= schema.minItems, `${path}: array length ${value.length} < ${schema.minItems}`);
    }
    if (schema.uniqueItems) {
      const serialized = value.map((v) => JSON.stringify(v));
      assert.equal(new Set(serialized).size, serialized.length, `${path}: duplicate array items`);
    }
    if (schema.items) {
      value.forEach((item, idx) => validateAgainstSchema(schema.items, item, `${path}[${idx}]`));
    }
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if (schema.minProperties !== undefined) {
      assert.ok(
        Object.keys(value).length >= schema.minProperties,
        `${path}: fewer than ${schema.minProperties} properties`,
      );
    }
    if (schema.required) {
      for (const req of schema.required) {
        assert.ok(Object.hasOwn(value, req), `${path}: missing required property '${req}'`);
      }
    }
    if (schema.additionalProperties === false && schema.properties) {
      for (const key of Object.keys(value)) {
        assert.ok(Object.hasOwn(schema.properties, key), `${path}: unexpected property '${key}'`);
      }
    }
    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (Object.hasOwn(value, key)) {
          validateAgainstSchema(propSchema, value[key], `${path}.${key}`);
        }
      }
    }
    if (schema.allOf) {
      for (const cond of schema.allOf) {
        if (cond.if) {
          let matchedIf = false;
          try {
            validateAgainstSchema(cond.if, value, path);
            matchedIf = true;
          } catch {
            matchedIf = false;
          }
          if (matchedIf && cond.then) validateAgainstSchema(cond.then, value, path);
          else if (!matchedIf && cond.else) validateAgainstSchema(cond.else, value, path);
        } else {
          validateAgainstSchema(cond, value, path);
        }
      }
    }
  }
}

export function discoverCoverageBindings(
  packageCatalog,
  packageCoverage,
  contractCases,
  knownHeldNames = ['@gui3/patterns'],
) {
  const findings = [];
  const heldSet = new Set([
    ...knownHeldNames,
    ...(packageCatalog.held ?? []).map((h) => h.name),
  ]);
  const coverageByName = new Map(packageCoverage.packages.map((p) => [p.name, p]));
  const casesByPkg = new Map();
  for (const c of contractCases.cases) {
    if (!casesByPkg.has(c.package)) casesByPkg.set(c.package, { positive: [], fault: [] });
    casesByPkg.get(c.package)[c.variant].push(c);
  }
  for (const pkg of packageCatalog.packages) {
    if (heldSet.has(pkg.name)) {
      findings.push({
        findingId: 'FINDING.COV.HELD_PACKAGE_LEAKED',
        package: pkg.name,
        version: pkg.version,
      });
    }
    const cov = coverageByName.get(pkg.name);
    const pair = casesByPkg.get(pkg.name);
    if (!cov || !pair || pair.positive.length < 1 || pair.fault.length < 1) {
      findings.push({
        findingId: 'FINDING.COV.UNCOVERED_SELECTED_PACKAGE',
        package: pkg.name,
        version: pkg.version,
      });
    }
  }
  return findings;
}

export function resolveAffectedPackagesByVersion(dependencyGraph, packageName, version) {
  const key = `${packageName}@${version}`;
  const node = dependencyGraph.nodes.find((n) => n.id === key);
  if (!node) {
    throw new Error(`Unknown package@version identity in dependency graph: ${key}`);
  }
  return [...node.affectedSelectedPackages];
}

export function evaluateContractFixture(fixture) {
  const required = fixture.expectedAssertion.requiredFacts;
  const actual = fixture.evaluatedFacts;
  const allMatch = Object.entries(required).every(([k, v]) => actual[k] === v);
  if (allMatch) {
    return { status: 'PASS', findingId: null };
  }
  return {
    status: 'FAIL',
    findingId: fixture.expectedOutcome.findingId ?? 'FINDING.CONTRACT.UNSPECIFIED',
  };
}

export function evaluateDslScenario(scenariosSchema, scenarioObj) {
  const singleScenarioSchema = scenariosSchema.properties.scenarios.items;
  try {
    validateAgainstSchema(singleScenarioSchema, scenarioObj, `scenario(${scenarioObj?.id ?? 'unknown'})`);
    return { valid: true, findingId: null };
  } catch (err) {
    return { valid: false, findingId: 'FINDING.DSL.INVALID_STEP_SCHEMA', error: err.message };
  }
}

async function main() {
  const { values: flags } = parseArgs({
    options: {
      json: { type: 'boolean', default: false },
      'verify-negative-controls': { type: 'boolean', default: false },
      'catalog-override': { type: 'string' },
    },
    strict: true,
  });

  const schemasDir = join(here, 'schemas');
  const [
    indexSchema,
    popSchema,
    depGraphSchema,
    rulesSchema,
    controlsSchema,
    pkgCovSchema,
    casesSchema,
    journeysSchema,
    scenariosSchema,
    dslExtSchema,
    dslCasesSchema,
    manualSchema,
    fixtureSchema,
    incSchema,
  ] = await Promise.all([
    readJson(join(schemasDir, 'catalog-index.schema.json')),
    readJson(join(schemasDir, 'package-populations.schema.json')),
    readJson(join(schemasDir, 'dependency-graph.schema.json')),
    readJson(join(schemasDir, 'rules.schema.json')),
    readJson(join(schemasDir, 'controls.schema.json')),
    readJson(join(schemasDir, 'package-coverage.schema.json')),
    readJson(join(schemasDir, 'contract-cases.schema.json')),
    readJson(join(schemasDir, 'ui-journeys.schema.json')),
    readJson(join(schemasDir, 'scenarios.schema.json')),
    readJson(join(schemasDir, 'dsl-extensions.schema.json')),
    readJson(join(schemasDir, 'dsl-extension-cases.schema.json')),
    readJson(join(schemasDir, 'manual-requirements.schema.json')),
    readJson(join(schemasDir, 'contract-fixture.schema.json')),
    readJson(join(schemasDir, 'incremental-fixture.schema.json')),
  ]);

  const [
    indexData,
    popData,
    depGraphData,
    rulesData,
    controlsData,
    requiredData,
    pkgCovData,
    casesData,
    journeysData,
    scenariosData,
    dslExtData,
    dslCasesData,
    manualData,
  ] = await Promise.all([
    readJson(join(here, 'index.json')),
    readJson(join(here, 'package-populations.json')),
    readJson(join(here, 'dependency-graph.json')),
    readJson(join(here, 'rules.json')),
    readJson(join(here, 'controls.json')),
    readJson(join(here, 'required.json')),
    readJson(join(here, 'package-coverage.json')),
    readJson(join(here, 'contract-cases.json')),
    readJson(join(here, 'ui-journeys.json')),
    readJson(join(here, 'scenarios.json')),
    readJson(join(here, 'dsl-extensions.json')),
    readJson(join(fixturesRoot, 'dsl/dsl-extension-cases.json')),
    readJson(join(here, 'manual-requirements.json')),
  ]);

  validateAgainstSchema(indexSchema, indexData, 'index.json');
  validateAgainstSchema(popSchema, popData, 'package-populations.json');
  validateAgainstSchema(depGraphSchema, depGraphData, 'dependency-graph.json');
  validateAgainstSchema(rulesSchema, rulesData, 'rules.json');
  validateAgainstSchema(controlsSchema, controlsData, 'controls.json');
  validateAgainstSchema(pkgCovSchema, pkgCovData, 'package-coverage.json');
  validateAgainstSchema(casesSchema, casesData, 'contract-cases.json');
  validateAgainstSchema(journeysSchema, journeysData, 'ui-journeys.json');
  validateAgainstSchema(scenariosSchema, scenariosData, 'scenarios.json');
  validateAgainstSchema(dslExtSchema, dslExtData, 'dsl-extensions.json');
  validateAgainstSchema(dslCasesSchema, dslCasesData, 'dsl-extension-cases.json');
  validateAgainstSchema(manualSchema, manualData, 'manual-requirements.json');

  // Verify file digests listed in catalog/index.json
  for (const entry of indexData.files) {
    const full = join(repoRoot, entry.path);
    const bytes = await readFile(full);
    assert.equal(bytes.length, entry.bytes, `Byte size mismatch for ${entry.path}`);
    assert.equal(sha256Bytes(bytes), entry.sha256, `SHA-256 mismatch for ${entry.path}`);
  }

  // Dynamic discovery against config/package-catalog.json
  const catalogSourcePath = flags['catalog-override']
    ? resolve(flags['catalog-override'])
    : join(repoRoot, indexData.discoverySource);
  const repoCatalog = await readJson(catalogSourcePath);
  const discoveryFindings = discoverCoverageBindings(
    repoCatalog,
    pkgCovData,
    casesData,
    popData.heldCandidates.map((h) => h.name),
  );
  assert.equal(
    discoveryFindings.length,
    0,
    `Package discovery findings detected: ${JSON.stringify(discoveryFindings)}`,
  );

  // Verify populations separation & versioned dependency graph invariants (F-03-002)
  assert.equal(popData.formalPins.length, 5);
  assert.equal(popData.workingSelections.length, 7);
  assert.equal(popData.scopedBridgeSelections.length, 1);
  assert.equal(popData.compatibilityCopies.length, 1);
  assert.equal(popData.compatibilityCopies[0].version, '0.1.0-alpha.3');
  assert.equal(popData.heldCandidates.length, 1);
  assert.equal(popData.heldCandidates[0].name, '@gui3/patterns');
  assert.deepEqual(
    resolveAffectedPackagesByVersion(depGraphData, '@gui3/containers', '0.1.0-alpha.5'),
    ['@gui3/containers'],
  );
  assert.deepEqual(
    resolveAffectedPackagesByVersion(depGraphData, '@gui3/containers', '0.1.0-alpha.3'),
    ['@gui3/charts', '@gui3/containers', '@gui3/forms', '@gui3/table', '@gui3/tree'],
  );

  // Verify profile alignment in required.json
  for (const [profile, ids] of Object.entries(requiredData)) {
    const declared = controlsData.checks
      .filter((c) => c.profiles.includes(profile))
      .map((c) => c.id)
      .sort(compare);
    assert.deepEqual([...ids].sort(compare), declared, `Profile mismatch for ${profile}`);
  }

  // Validate and evaluate all 26 package contract fixtures
  assert.equal(casesData.cases.length, 26);
  const seenCaseIds = new Set();
  const seenFaultFindings = new Set();
  let passEvaluated = 0;
  let faultEvaluated = 0;

  for (const c of casesData.cases) {
    assert.ok(!seenCaseIds.has(c.id), `Duplicate contract case ID ${c.id}`);
    seenCaseIds.add(c.id);
    const fixBytes = await readFile(join(repoRoot, c.fixturePath));
    assert.equal(sha256Bytes(fixBytes), c.fixtureSha256, `Fixture SHA mismatch on ${c.id}`);
    const fixture = JSON.parse(fixBytes.toString('utf8'));
    validateAgainstSchema(fixtureSchema, fixture, c.fixturePath);
    assert.equal(fixture.caseId, c.id);
    const outcome = evaluateContractFixture(fixture);
    assert.equal(outcome.status, c.expectedStatus, `Unexpected status for ${c.id}`);
    assert.equal(outcome.findingId, c.expectedFindingId, `Unexpected findingId for ${c.id}`);
    if (c.variant === 'positive') passEvaluated += 1;
    else {
      faultEvaluated += 1;
      assert.ok(c.expectedFindingId, `Missing expectedFindingId on ${c.id}`);
      seenFaultFindings.add(c.expectedFindingId);
    }
  }
  assert.equal(passEvaluated, 13);
  assert.equal(faultEvaluated, 13);
  assert.equal(seenFaultFindings.size, 13);

  // Validate all 18 DSL extension positive & fault cases (G09 / F-03-003)
  let dslPassCount = 0;
  let dslFaultCount = 0;
  for (const dc of dslCasesData.cases) {
    const res = evaluateDslScenario(scenariosSchema, dc.scenario);
    assert.equal(res.valid, dc.expectedValid, `DSL case ${dc.id} validity mismatch`);
    assert.equal(res.findingId, dc.expectedFindingId, `DSL case ${dc.id} finding mismatch`);
    if (dc.variant === 'positive') dslPassCount += 1;
    else dslFaultCount += 1;
  }
  assert.equal(dslPassCount, 9);
  assert.equal(dslFaultCount, 9);

  // Verify >= 2 observable UI journeys per surface from N06 through N11 + unique scenario facts
  const surfaceCounts = new Map();
  const seenJourneyIds = new Set();
  const seenFacts = new Set();
  for (const j of journeysData.journeys) {
    assert.ok(!seenJourneyIds.has(j.id), `Duplicate UI journey ID ${j.id}`);
    seenJourneyIds.add(j.id);
    surfaceCounts.set(j.surface, (surfaceCounts.get(j.surface) ?? 0) + 1);
    assert.deepEqual([...j.engines].sort(), ['chromium', 'firefox']);
    for (const f of j.observedFacts) {
      assert.ok(!seenFacts.has(f), `Duplicate observed fact ${f}`);
      seenFacts.add(f);
    }
  }
  for (const s of ['N06', 'N07', 'N08', 'N09', 'N10', 'N11']) {
    assert.ok((surfaceCounts.get(s) ?? 0) >= 2, `Surface ${s} has fewer than 2 UI journeys`);
  }
  assert.ok(seenJourneyIds.has('N07.WORKSPACE') && seenJourneyIds.has('STARTER.REGISTER'));

  // Verify every manual-only requirement carries explicit owner and reason
  for (const req of manualData.requirements) {
    assert.ok(req.owner.trim().length > 0 && req.reason.trim().length >= 20);
  }

  // Validate all 13 incremental GOV-COV-001 fixtures + worked example fixtures
  const incDir = join(fixturesRoot, 'incremental');
  const incFiles = (await readdir(incDir))
    .filter((f) => f.endsWith('.fixture.json'))
    .sort(compare);
  assert.equal(incFiles.length, 13);
  const incCategories = new Set();
  for (const f of incFiles) {
    const inc = await readJson(join(incDir, f));
    validateAgainstSchema(incSchema, inc, f);
    incCategories.add(inc.category);
    assert.equal(inc.decisions.base, inc.expectedDelta.base);
    assert.equal(inc.decisions.head, inc.expectedDelta.head);
    if (inc.negativeCompanionCheck) {
      assert.equal(inc.negativeCompanionCheck.expectedMappingStatus, 'HOLD');
      assert.ok(inc.negativeCompanionCheck.expectedProblems.length >= 1);
    }
    if (inc.workedExampleArtifacts) {
      const wp = await readJson(join(repoRoot, inc.workedExampleArtifacts.positiveFixturePath));
      const wf = await readJson(join(repoRoot, inc.workedExampleArtifacts.faultFixturePath));
      validateAgainstSchema(fixtureSchema, wp, 'worked-example/pass');
      validateAgainstSchema(fixtureSchema, wf, 'worked-example/fault');
      assert.equal(evaluateContractFixture(wp).status, 'PASS');
      const faultEval = evaluateContractFixture(wf);
      assert.equal(faultEval.status, 'FAIL');
      assert.equal(faultEval.findingId, inc.workedExampleArtifacts.expectedFaultFindingId);
    }
  }
  assert.equal(incCategories.size, 13);

  // Negative fail-closed controls (X03-INJ-13, X03-INJ-14, contract tamper, DSL tamper)
  let negativeControlsVerified = false;
  if (flags['verify-negative-controls']) {
    const syntheticCatalog = structuredClone(repoCatalog);
    syntheticCatalog.packages.push({
      name: '@gui3/unmapped-synthetic-pkg',
      version: '0.1.0-alpha.1',
      gui3Peers: {},
    });
    const missing = discoverCoverageBindings(syntheticCatalog, pkgCovData, casesData);
    assert.equal(missing.length, 1);
    assert.equal(missing[0].findingId, 'FINDING.COV.UNCOVERED_SELECTED_PACKAGE');

    const leakedCatalog = structuredClone(repoCatalog);
    leakedCatalog.packages.push({
      name: '@gui3/patterns',
      version: '0.1.0-alpha.1',
      gui3Peers: {},
    });
    const leakedFindings = discoverCoverageBindings(
      leakedCatalog,
      pkgCovData,
      casesData,
      popData.heldCandidates.map((h) => h.name),
    );
    assert.ok(leakedFindings.some((x) => x.findingId === 'FINDING.COV.HELD_PACKAGE_LEAKED'));

    const samplePass = await readJson(
      join(repoRoot, casesData.cases.find((c) => c.id === 'CONTRACT.TOKENS.PASS').fixturePath),
    );
    samplePass.evaluatedFacts.aliasesResolvedAndAcyclic = false;
    assert.equal(evaluateContractFixture(samplePass).status, 'FAIL');

    const badDsl = structuredClone(scenariosData.scenarios[0]);
    badDsl.steps.push({ op: 'fill', target: { role: 'textbox', name: 'Broken' } });
    assert.equal(evaluateDslScenario(scenariosSchema, badDsl).valid, false);
    negativeControlsVerified = true;
  }

  const summary = {
    schemaVersion: indexData.schemaVersion,
    status: 'VALID',
    discoverySource: indexData.discoverySource,
    selectedPackages: repoCatalog.packages.length,
    formalPins: popData.formalPins.length,
    workingSelections: popData.workingSelections.length,
    scopedBridgeSelections: popData.scopedBridgeSelections.length,
    compatibilityCopies: popData.compatibilityCopies.length,
    heldCandidates: popData.heldCandidates.length,
    versionedGraphNodes: depGraphData.nodes.length,
    versionedGraphEdges: depGraphData.edges.length,
    contractCases: { total: casesData.cases.length, pass: passEvaluated, fault: faultEvaluated },
    dslValidationCases: { total: dslCasesData.cases.length, pass: dslPassCount, fault: dslFaultCount },
    uiJourneys: {
      total: journeysData.journeys.length,
      bySurface: Object.fromEntries([...surfaceCounts.entries()].sort(([a], [b]) => compare(a, b))),
    },
    manualRequirements: manualData.requirements.length,
    incrementalFixtures: incFiles.length,
    catalogDigestSha256: hashCanonical(indexData.files),
    negativeControlsVerified,
  };

  if (flags.json) {
    process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
  } else {
    console.log(
      `VALID gui3-conventions-coverage catalog v${summary.schemaVersion}: ` +
        `${summary.selectedPackages} packages (${passEvaluated} PASS + ${faultEvaluated} FAULT contracts), ` +
        `${summary.dslValidationCases.total} DSL cases (${dslPassCount} PASS + ${dslFaultCount} FAULT), ` +
        `${summary.uiJourneys.total} UI journeys across N06-N11 + starter, ` +
        `${summary.manualRequirements} manual requirements, ` +
        `${summary.incrementalFixtures} GOV-COV-001 incremental fixtures.` +
        (negativeControlsVerified ? ' Negative controls caught as expected.' : ''),
    );
  }
}

const isDirectEntrypoint = (() => {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
})();

if (isDirectEntrypoint) {
  main().catch((err) => {
    console.error('INVALID CATALOG:', err.message);
    process.exitCode = 1;
  });
}
