import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const runner = join(root, 'tools', 'repository', 'run-python.mjs');
const verifier = join(root, 'tools', 'repository', 'verify-release.py');
const fixtureBuilder = join(root, 'tools', 'repository', 'fixtures', 'verify-release', 'build_miniature_fixture.py');
const legacyR3Verifier = join(root, 'tools', 'gui3-release', 'r3', 'verification', 'check-package-atlases.py');

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function runPy(script, args, cwd = root) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [runner, script, ...args], {
    cwd,
    encoding: 'utf8',
    env
  });
}

function createTempDir(t, prefix = 'gui3-verify-test-') {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function buildMiniFixture(dir) {
  const res = runPy(fixtureBuilder, ['--out', dir]);
  assert.equal(res.status, 0, res.stdout + res.stderr);
  return JSON.parse(res.stdout);
}

/**
 * Helper: mutates a copy of the miniature runtime ZIP in Python, refreshing internal
 * release-manifest.json, SHA256SUMS.txt, external .sha256 receipt, and Drive release metadata
 * so negative tests reach the exact intended inner verification layer!
 */
function mutateReleaseCopy(baseDir, workDir, pyMutationCode) {
  cpSync(baseDir, workDir, { recursive: true });
  const helperScript = join(workDir, '_mutate.py');
  writeFileSync(
    helperScript,
    `import hashlib, io, json, pathlib, sys, zipfile
sys.path.insert(0, ${JSON.stringify(join(root, 'tools', 'repository', 'fixtures', 'verify-release'))})
import build_miniature_fixture as bmf

work = pathlib.Path(${JSON.stringify(workDir)})
rel = work / "release"
rzip = next(rel.glob("*Working-Release*.zip"))
repo_zip = next(rel.glob("*Repository*.zip"))
bundle = next(rel.glob("*.bundle"))
sha_file = next(rel.glob("*.sha256"))
drive_inv_path = work / "drive-inventory-miniature.json"

with zipfile.ZipFile(rzip, "r") as zf:
    members = {m: zf.read(m) for m in zf.namelist() if not m.endswith("/")}
manifest = json.loads(members.pop("release-manifest.json").decode("utf-8"))
members.pop("SHA256SUMS.txt", None)

${pyMutationCode}

manifest["files"] = [
    {"member": m, "bytes": len(b), "sha256": bmf.sha256_bytes(b)}
    for m, b in sorted(members.items())
]
new_zip_bytes = bmf.build_runtime_zip_bytes(members, manifest)
rzip.write_bytes(new_zip_bytes)

r_sha = bmf.sha256_bytes(rzip.read_bytes())
z_sha = bmf.sha256_bytes(repo_zip.read_bytes())
b_sha = bmf.sha256_bytes(bundle.read_bytes())
sha_bytes = f"{r_sha}  {rzip.name}\\n{z_sha}  {repo_zip.name}\\n{b_sha}  {bundle.name}\\n".encode("utf-8")
sha_file.write_bytes(sha_bytes)
c_sha = bmf.sha256_bytes(sha_bytes)

inv = json.loads(drive_inv_path.read_text("utf-8"))
for item in inv["items"]:
    if item.get("title") == rzip.name:
        item["fileSize"] = str(rzip.stat().st_size)
        item["sha256"] = r_sha
    elif item.get("title") == repo_zip.name:
        item["fileSize"] = str(repo_zip.stat().st_size)
        item["sha256"] = z_sha
    elif item.get("title") == sha_file.name:
        item["fileSize"] = str(sha_file.stat().st_size)
        item["sha256"] = c_sha
drive_inv_path.write_text(json.dumps(inv, indent=2) + "\\n", encoding="utf-8")

# Also keep selection drive.releaseFiles outer byte/sha pins aligned when testing inner layers
sel_path = work / "selection-miniature.json"
sel = json.loads(sel_path.read_text("utf-8"))
for rf in sel["drive"]["releaseFiles"]:
    if rf["role"] == "runtime_zip":
        rf["bytes"] = rzip.stat().st_size
        rf["sha256"] = r_sha
    elif rf["role"] == "repo_zip":
        rf["bytes"] = repo_zip.stat().st_size
        rf["sha256"] = z_sha
    elif rf["role"] == "checksums":
        rf["bytes"] = sha_file.stat().st_size
        rf["sha256"] = c_sha
sel_path.write_text(json.dumps(sel, indent=2) + "\\n", encoding="utf-8")
`,
    'utf8'
  );
  const res = runPy(helperScript, []);
  assert.equal(res.status, 0, res.stdout + res.stderr);
  rmSync(helperScript, { force: true });
}

test('reproduces historical r3 verifier failure on clean v6 ZIP while preserving r3 compatibility', t => {
  const dir = createTempDir(t);
  const fixture = buildMiniFixture(dir);

  // 1. Clean v6 consumer runtime ZIP lacks verification/offline-entry-checks.json -> r3 helper exits 1
  const cleanRun = runPy(legacyR3Verifier, [fixture.runtimeZip]);
  assert.notEqual(cleanRun.status, 0, 'Expected historical r3 verifier to fail on clean v6 runtime ZIP');
  assert.match(cleanRun.stderr + cleanRun.stdout, /verification\/offline-entry-checks\.json/);

  // 2. Historical r3 archive with verification/offline-entry-checks.json -> r3 helper still exits 0
  const legacyRun = runPy(legacyR3Verifier, [fixture.r3LegacyZip]);
  assert.equal(legacyRun.status, 0, legacyRun.stdout + legacyRun.stderr);
  assert.match(legacyRun.stdout, /4 distinct package Atlases verified\./);
});

test('passes known-good miniature release offline and leaves all inputs byte-identical', t => {
  const dir = createTempDir(t);
  const fixture = buildMiniFixture(dir);
  const reportPath = join(dir, 'report.json');

  const trackedInputs = [
    fixture.runtimeZip,
    fixture.repoZip,
    fixture.bundle,
    fixture.checksums,
    fixture.selection,
    fixture.driveInventory
  ];
  const before = Object.fromEntries(trackedInputs.map(p => [p, { size: statSync(p).size, sha: sha256File(p) }]));

  const res = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', fixture.selection,
    '--drive-inventory', fixture.driveInventory,
    '--json-out', reportPath
  ]);
  assert.equal(res.status, 0, res.stdout + res.stderr);
  assert.ok(existsSync(reportPath));
  const report = JSON.parse(readFileSync(reportPath, 'utf8'));
  assert.equal(report.overallStatus, 'passed');
  assert.equal(report.exitCode, 0);
  assert.equal(report.inputsUntouched, true);
  assert.equal(report.findingCount, 0);
  assert.equal(report.sections.packages.selectedPackageCount, 4);
  assert.equal(report.sections.demos.distinctDedicatedDemos, 4);
  assert.equal(report.sections.drive_snapshot.status, 'passed');
  assert.equal(report.sections.drive_snapshot.liveDriveObservation.status, 'unverified');

  for (const p of trackedInputs) {
    assert.equal(statSync(p).size, before[p].size, `Size changed for ${basename(p)}`);
    assert.equal(sha256File(p), before[p].sha, `SHA-256 changed for ${basename(p)}`);
  }
});

test('rejects an extra QA file blessed by a candidate manifest AND an innocent-looking extra file', t => {
  const baseDir = createTempDir(t);
  buildMiniFixture(baseDir);

  // Case A: Raw bridge QA file blessed by candidate release-manifest.json
  const qaDir = createTempDir(t);
  mutateReleaseCopy(
    baseDir,
    qaDir,
    `members["packages/gui3-echarts-offline-bridge/qa/svg-smoke-report.json"] = b'{"status":"pass"}\\n'`
  );
  const qaReport = join(qaDir, 'qa-report.json');
  const qaRes = runPy(verifier, [
    '--release-dir', join(qaDir, 'release'),
    '--selection', join(qaDir, 'selection-miniature.json'),
    '--drive-inventory', join(qaDir, 'drive-inventory-miniature.json'),
    '--json-out', qaReport
  ]);
  assert.equal(qaRes.status, 1);
  const qaJson = JSON.parse(readFileSync(qaReport, 'utf8'));
  assert.equal(qaJson.sections.outer_receipt.status, 'passed', 'Outer receipt must pass so inner check is tested');
  const qaFinding = qaJson.findings.find(f => f.code === 'UNAPPROVED_RUNTIME_MEMBER');
  assert.ok(qaFinding, 'Expected UNAPPROVED_RUNTIME_MEMBER');
  assert.equal(qaFinding.target, 'packages/gui3-echarts-offline-bridge/qa/svg-smoke-report.json');
  assert.equal(qaFinding.classification, 'dev_qa_artifact');
  assert.equal(qaFinding.observed.blessedByCandidateManifest, true);

  // Case B: Innocent-looking ordinary file that does NOT match any Dev/QA filename pattern
  const ordinaryDir = createTempDir(t);
  mutateReleaseCopy(
    baseDir,
    ordinaryDir,
    `members["packages/gui3-charts/NOTES.txt"] = b"Extra maintainer notes.\\n"`
  );
  const ordReport = join(ordinaryDir, 'ord-report.json');
  const ordRes = runPy(verifier, [
    '--release-dir', join(ordinaryDir, 'release'),
    '--selection', join(ordinaryDir, 'selection-miniature.json'),
    '--drive-inventory', join(ordinaryDir, 'drive-inventory-miniature.json'),
    '--json-out', ordReport
  ]);
  assert.equal(ordRes.status, 1);
  const ordJson = JSON.parse(readFileSync(ordReport, 'utf8'));
  assert.equal(ordJson.sections.outer_receipt.status, 'passed');
  const ordFinding = ordJson.findings.find(f => f.code === 'UNAPPROVED_RUNTIME_MEMBER');
  assert.ok(ordFinding);
  assert.equal(ordFinding.target, 'packages/gui3-charts/NOTES.txt');
  assert.equal(ordFinding.classification, 'unselected_file');
});

test('rejects a missing Table dedicated demo, a held Patterns tarball, and a modified package tarball', t => {
  const baseDir = createTempDir(t);
  const fixture = buildMiniFixture(baseDir);

  // Case A: Missing Table dedicated demo
  const missingDemoDir = createTempDir(t);
  mutateReleaseCopy(
    baseDir,
    missingDemoDir,
    `members.pop("packages/gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html")`
  );
  const demoReport = join(missingDemoDir, 'demo-report.json');
  const demoRes = runPy(verifier, [
    '--release-dir', join(missingDemoDir, 'release'),
    '--selection', join(missingDemoDir, 'selection-miniature.json'),
    '--drive-inventory', join(missingDemoDir, 'drive-inventory-miniature.json'),
    '--json-out', demoReport
  ]);
  assert.equal(demoRes.status, 1);
  const demoJson = JSON.parse(readFileSync(demoReport, 'utf8'));
  assert.ok(demoJson.findings.some(f => f.code === 'MISSING_DEDICATED_DEMO' && f.target === '@gui3/table@0.1.0-alpha.2'));
  assert.ok(demoJson.findings.some(f => f.code === 'MISSING_RUNTIME_MEMBER' && f.target === 'packages/gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html'));

  // Case B: Held @gui3/patterns@0.1.0-alpha.1 tarball injected
  const heldDir = createTempDir(t);
  mutateReleaseCopy(
    baseDir,
    heldDir,
    `members["packages/gui3-patterns/gui3-patterns-0.1.0-alpha.1.tgz"] = pathlib.Path(${JSON.stringify(fixture.heldPatternsTarball)}).read_bytes()`
  );
  const heldReport = join(heldDir, 'held-report.json');
  const heldRes = runPy(verifier, [
    '--release-dir', join(heldDir, 'release'),
    '--selection', join(heldDir, 'selection-miniature.json'),
    '--drive-inventory', join(heldDir, 'drive-inventory-miniature.json'),
    '--json-out', heldReport
  ]);
  assert.equal(heldRes.status, 1);
  const heldJson = JSON.parse(readFileSync(heldReport, 'utf8'));
  assert.ok(heldJson.findings.some(f => f.code === 'HELD_PACKAGE_PRESENT' && String(f.target).includes('@gui3/patterns')));

  // Case C: Changed tarball bytes & version with refreshed candidate manifest & outer receipt
  const modTarDir = createTempDir(t);
  mutateReleaseCopy(
    baseDir,
    modTarDir,
    `tampered = bmf.make_deterministic_tgz({"name": "@gui3/table", "version": "0.1.0-alpha.99"}, {"index.js": b"export const x = 99;\\n"})
members["packages/gui3-table/gui3-table-0.1.0-alpha.2.tgz"] = tampered
for wp in manifest["workingPackages"]:
    if wp["name"] == "@gui3/table":
        wp["version"] = "0.1.0-alpha.99"
        wp["sha256"] = bmf.sha256_bytes(tampered)`
  );
  const modReport = join(modTarDir, 'mod-report.json');
  const modRes = runPy(verifier, [
    '--release-dir', join(modTarDir, 'release'),
    '--selection', join(modTarDir, 'selection-miniature.json'),
    '--drive-inventory', join(modTarDir, 'drive-inventory-miniature.json'),
    '--json-out', modReport
  ]);
  assert.equal(modRes.status, 1);
  const modJson = JSON.parse(readFileSync(modReport, 'utf8'));
  assert.equal(modJson.sections.outer_receipt.status, 'passed');
  assert.ok(modJson.findings.some(f => f.code === 'PACKAGE_TARBALL_HASH_MISMATCH' && f.target === '@gui3/table@0.1.0-alpha.2'));
  assert.ok(modJson.findings.some(f => f.code === 'PACKAGE_IDENTITY_MISMATCH' && f.target === 'packages/gui3-table/gui3-table-0.1.0-alpha.2.tgz'));
});

test('rejects misplaced or duplicated bridge parent and extra old release file in Drive snapshot', t => {
  const baseDir = createTempDir(t);
  const fixture = buildMiniFixture(baseDir);

  // Case A: Misplaced bridge parent (placed under Latest Standard root instead of gui3-charts)
  const wrongParentInv = JSON.parse(readFileSync(fixture.driveInventory, 'utf8'));
  for (const item of wrongParentInv.items) {
    if (item.id === '1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M') {
      item.parentId = '1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK';
    }
  }
  const wrongParentPath = join(baseDir, 'drive-wrong-bridge-parent.json');
  writeFileSync(wrongParentPath, JSON.stringify(wrongParentInv, null, 2));
  const wpReport = join(baseDir, 'wp-report.json');
  const wpRes = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', fixture.selection,
    '--drive-inventory', wrongParentPath,
    '--json-out', wpReport
  ]);
  assert.equal(wpRes.status, 1);
  const wpJson = JSON.parse(readFileSync(wpReport, 'utf8'));
  const wpFinding = wpJson.findings.find(f => f.code === 'DRIVE_BRIDGE_PARENT_MISMATCH');
  assert.ok(wpFinding);
  assert.equal(wpFinding.target, '1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M');
  assert.equal(wpFinding.expected, '1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7');
  assert.equal(wpFinding.observed, '1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK');

  // Case B: Duplicated bridge folder in Drive snapshot
  const dupInv = JSON.parse(readFileSync(fixture.driveInventory, 'utf8'));
  dupInv.items.push({
    id: '1DuplicateBridgeFolderId999999999',
    title: 'gui3-echarts-offline-bridge',
    parentId: '1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK',
    mimeType: 'application/vnd.google-apps.folder'
  });
  const dupPath = join(baseDir, 'drive-dup-bridge.json');
  writeFileSync(dupPath, JSON.stringify(dupInv, null, 2));
  const dupReport = join(baseDir, 'dup-report.json');
  const dupRes = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', fixture.selection,
    '--drive-inventory', dupPath,
    '--json-out', dupReport
  ]);
  assert.equal(dupRes.status, 1);
  const dupJson = JSON.parse(readFileSync(dupReport, 'utf8'));
  assert.ok(dupJson.findings.some(f => f.code === 'DRIVE_DUPLICATE_PACKAGE_OBSERVATION'));

  // Case C: Stale/extra old r3.1 file left in Drive releases folder
  const extraRelInv = JSON.parse(readFileSync(fixture.driveInventory, 'utf8'));
  extraRelInv.items.push({
    id: '1xo3JioRGRAM5a_qBHkCiCqTEPiR7DdjQ',
    title: 'GUI3-UIUX-Conventions-Repository-2026-11-30-r3.1.zip',
    parentId: '1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM',
    mimeType: 'application/zip',
    fileSize: '7789105'
  });
  const extraRelPath = join(baseDir, 'drive-extra-release.json');
  writeFileSync(extraRelPath, JSON.stringify(extraRelInv, null, 2));
  const erReport = join(baseDir, 'er-report.json');
  const erRes = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', fixture.selection,
    '--drive-inventory', extraRelPath,
    '--json-out', erReport
  ]);
  assert.equal(erRes.status, 1);
  const erJson = JSON.parse(readFileSync(erReport, 'utf8'));
  assert.ok(erJson.findings.some(f => f.code === 'DRIVE_RELEASES_MEMBERSHIP_MISMATCH' && f.target === '1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM'));
});

test('rejects source ZIP from a different Git tree paired with a matching test receipt, and swapped outer digests', t => {
  const baseDir = createTempDir(t);
  buildMiniFixture(baseDir);

  // Case A: Mutate README.md inside Repository ZIP and refresh outer .sha256 receipt
  const diffTreeDir = createTempDir(t);
  mutateReleaseCopy(
    baseDir,
    diffTreeDir,
    `with zipfile.ZipFile(repo_zip, "r") as zf:
    r_entries = {i.filename: (zf.read(i), (i.external_attr >> 16) & 0xFFFF or 0o100644) for i in zf.infolist() if not i.is_dir()}
r_entries["README.md"] = (b"# Tampered repository ZIP tree\\n", 0o100644)
repo_zip.write_bytes(bmf.make_deterministic_zip(r_entries))`
  );
  const treeReport = join(diffTreeDir, 'tree-report.json');
  const treeRes = runPy(verifier, [
    '--release-dir', join(diffTreeDir, 'release'),
    '--selection', join(diffTreeDir, 'selection-miniature.json'),
    '--drive-inventory', join(diffTreeDir, 'drive-inventory-miniature.json'),
    '--json-out', treeReport
  ]);
  assert.equal(treeRes.status, 1);
  const treeJson = JSON.parse(readFileSync(treeReport, 'utf8'));
  assert.equal(treeJson.sections.outer_receipt.status, 'passed', 'Matching test receipt must let git_parity layer run');
  assert.ok(treeJson.findings.some(f => f.code === 'REPO_ZIP_GIT_TREE_MISMATCH' && f.target === 'README.md'));

  // Case B: Swapped outer digests in .sha256 receipt
  const swapDir = createTempDir(t);
  cpSync(baseDir, swapDir, { recursive: true });
  const shaPath = join(swapDir, 'release', 'GUI3-Latest-Standard-2026-11-30-r4-miniature.sha256');
  const lines = readFileSync(shaPath, 'utf8').trim().split('\n').map(l => l.trim().split(/\s+/));
  const swapped = `${lines[1][0]}  ${lines[0][1]}\n${lines[0][0]}  ${lines[1][1]}\n${lines[2][0]}  ${lines[2][1]}\n`;
  writeFileSync(shaPath, swapped, 'utf8');
  const swapReport = join(swapDir, 'swap-report.json');
  const swapRes = runPy(verifier, [
    '--release-dir', join(swapDir, 'release'),
    '--selection', join(swapDir, 'selection-miniature.json'),
    '--drive-inventory', join(swapDir, 'drive-inventory-miniature.json'),
    '--json-out', swapReport
  ]);
  assert.equal(swapRes.status, 1);
  const swapJson = JSON.parse(readFileSync(swapReport, 'utf8'));
  assert.equal(swapJson.sections.outer_receipt.status, 'failed');
  assert.ok(swapJson.findings.some(f => f.code === 'OUTER_RECEIPT_HASH_MISMATCH'));
});

test('reports absent or stale Drive observation as unverified and returns nonzero on missing inputs', t => {
  const dir = createTempDir(t);
  const fixture = buildMiniFixture(dir);

  // Absent --drive-inventory -> unverified, exit 2 by default
  const absentReport = join(dir, 'absent-drive.json');
  const absentRes = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', fixture.selection,
    '--json-out', absentReport
  ]);
  assert.equal(absentRes.status, 2);
  const absentJson = JSON.parse(readFileSync(absentReport, 'utf8'));
  assert.equal(absentJson.sections.drive_snapshot.status, 'unverified');

  // A diagnostic option cannot turn missing required evidence into release acceptance.
  const allowedRes = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', fixture.selection,
    '--allow-unverified-drive',
    '--json-out', absentReport
  ]);
  assert.equal(allowedRes.status, 2);
  assert.equal(JSON.parse(readFileSync(absentReport, 'utf8')).sections.drive_snapshot.status, 'unverified');

  // Stale Drive inventory (capturedAt older than release artifact modifiedTime) -> unverified, exit 1
  const staleInv = JSON.parse(readFileSync(fixture.driveInventory, 'utf8'));
  staleInv.capturedAt = '2026-11-30T10:00:00Z';
  const stalePath = join(dir, 'stale-drive.json');
  writeFileSync(stalePath, JSON.stringify(staleInv, null, 2));
  const staleReport = join(dir, 'stale-report.json');
  const staleRes = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', fixture.selection,
    '--drive-inventory', stalePath,
    '--json-out', staleReport
  ]);
  assert.equal(staleRes.status, 1);
  assert.equal(JSON.parse(readFileSync(staleReport, 'utf8')).sections.drive_snapshot.status, 'unverified');

  // Missing required input file -> exit 2, names missing file
  const missRes = runPy(verifier, [
    '--runtime-zip', join(dir, 'does-not-exist.zip'),
    '--repo-zip', fixture.repoZip,
    '--bundle', fixture.bundle,
    '--checksums', fixture.checksums,
    '--selection', fixture.selection,
    '--drive-inventory', fixture.driveInventory
  ]);
  assert.equal(missRes.status, 2);
  assert.match(missRes.stdout, /MISSING_REQUIRED_INPUT.*does-not-exist\.zip/);
});

test('accepts Executor 01 and Drive REST v3 schema aliases (listingTime, approvedPins, zipMember, hash, parents[])', t => {
  const dir = createTempDir(t);
  const fixture = buildMiniFixture(dir);

  const sel = JSON.parse(readFileSync(fixture.selection, 'utf8'));
  const altSel = {
    releaseId: sel.release,
    gitTag: sel.repositoryTag,
    baselineTag: sel.previousRepositoryTag,
    approvedPins: [{ name: '@gui3/charts', version: '0.1.0' }],
    selectedPackages: sel.packages.map(p => ({
      name: p.name,
      version: p.version,
      directory: p.repoDirectory,
      zipMember: p.tarballMember,
      hash: p.tarballSha256,
      drive: {
        folderId: p.driveFolderId,
        parentId: p.driveParentId,
        contentFolderId: p.driveContentFolderId,
        tarballId: p.tarballDriveId,
        demoId: p.demo.driveId
      },
      dedicatedDemoAtlas: {
        zipMember: p.demo.member,
        hash: p.demo.sha256
      }
    })),
    compatibilityPackages: sel.compatibility.map(c => ({
      name: c.name,
      version: c.version,
      zipMember: c.member,
      hash: c.sha256,
      sourcePath: c.repoDirectory,
      driveId: c.driveId,
      parentId: c.driveParentId
    })),
    externalPeers: sel.lockedExternalPeers,
    designReferences: sel.references,
    excludedPackages: sel.held,
    entries: sel.members.map(m => ({ zipMember: m.member, role: m.role, hash: m.sha256, generated: m.generated })),
    releaseDestination: sel.drive
  };
  const altSelPath = join(dir, 'selection-alt.json');
  writeFileSync(altSelPath, JSON.stringify(altSel, null, 2));

  const inv = JSON.parse(readFileSync(fixture.driveInventory, 'utf8'));
  const altInv = {
    listingTime: inv.capturedAt,
    files: inv.items.map(it => ({
      id: it.id,
      name: it.title,
      parents: it.parentId ? [it.parentId] : [],
      mimeType: it.mimeType,
      size: it.fileSize ? Number(it.fileSize) : undefined,
      sha256: it.sha256,
      modifiedTime: it.modifiedTime
    }))
  };
  const altInvPath = join(dir, 'drive-inventory-alt.json');
  writeFileSync(altInvPath, JSON.stringify(altInv, null, 2));

  const res = runPy(verifier, [
    '--release-dir', fixture.releaseDir,
    '--selection', altSelPath,
    '--drive-inventory', altInvPath
  ]);
  assert.equal(res.status, 0, res.stdout + res.stderr);
});

test('accepts relative CLI paths (--release-dir, --selection, --drive-inventory) from a working directory', t => {
  const dir = createTempDir(t);
  buildMiniFixture(join(dir, 'sub'));
  const res = runPy(
    verifier,
    [
      '--release-dir', 'sub/release',
      '--selection', 'sub/selection-miniature.json',
      '--drive-inventory', 'sub/drive-inventory-miniature.json',
      '--json-out', 'sub/rel-report.json'
    ],
    dir
  );
  assert.equal(res.status, 0, res.stdout + res.stderr);
});

test('uses the frozen receipt and identifies only the unselected release-directory entries', t => {
  const dir = createTempDir(t);
  const fixture = buildMiniFixture(dir);
  const extras = ['earlier.sha256', 'notes.txt'];
  for (const filename of extras) writeFileSync(join(fixture.releaseDir, filename), 'unselected\n');

  const report = join(dir, 'four-files.json');
  const result = runPy(verifier, [
    '--release-dir', fixture.releaseDir, '--selection', fixture.selection,
    '--drive-inventory', fixture.driveInventory, '--json-out', report
  ]);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  const findings = JSON.parse(readFileSync(report, 'utf8')).findings;
  assert.deepEqual(findings.map(f => [f.code, f.target]), extras.map(name => ['EXTRA_RELEASE_DIR_ARTIFACT', name]));
});

test('uses the independent receipt digest even when the receipt still verifies every download', t => {
  const dir = createTempDir(t);
  const fixture = buildMiniFixture(dir);
  const receipt = readFileSync(fixture.checksums, 'utf8').trimEnd().split('\n');
  writeFileSync(fixture.checksums, receipt.reverse().join('\n') + '\n');
  const report = join(dir, 'receipt-pin.json');
  const result = runPy(verifier, [
    '--release-dir', fixture.releaseDir, '--selection', fixture.selection,
    '--drive-inventory', fixture.driveInventory, '--json-out', report
  ]);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  const findings = JSON.parse(readFileSync(report, 'utf8')).findings;
  assert.ok(findings.some(f => f.code === 'FROZEN_DOWNLOAD_MISMATCH' && f.target === basename(fixture.checksums)));
});

test('rejects external artifact overrides when auditing the contents of a release directory', t => {
  const dir = createTempDir(t);
  const fixture = buildMiniFixture(dir);
  const external = join(dir, basename(fixture.runtimeZip));
  cpSync(fixture.runtimeZip, external);
  rmSync(fixture.runtimeZip);
  const report = join(dir, 'external-override.json');
  const result = runPy(verifier, [
    '--release-dir', fixture.releaseDir, '--runtime-zip', external, '--selection', fixture.selection,
    '--drive-inventory', fixture.driveInventory, '--json-out', report
  ]);
  assert.equal(result.status, 2, result.stdout + result.stderr);
  const findings = JSON.parse(readFileSync(report, 'utf8')).findings;
  assert.ok(findings.some(f => f.code === 'INPUT_OUTSIDE_RELEASE_DIR' && f.target === external));
});
