export const SMOKE_BUDGET_MS = 30_000;

export interface ConformanceReportInput {
  version?: string;
  generatedAt?: string;
  durationMs: number;
  standaloneBrowser?: {
    executed: boolean;
    engine?: string;
    platform?: string;
    offlineVerified?: boolean;
    externalRequests?: number;
    uncaughtErrors?: number;
    matrix48Passed?: boolean;
    contrastPassed?: boolean;
    a11yPassed?: boolean;
    zeroShiftPassed?: boolean;
    visualDiffPassed?: boolean;
    maxVisualDriftRatio?: number;
  };
  browserAuxiliaryWindow?: {
    executed: boolean;
    mechanism?: string;
    passed?: boolean;
  };
  nativeCodeOssHost?: {
    executed: boolean;
    electronVersion?: string | null;
    codeOssCommit?: string | null;
    passed?: boolean;
    reason?: string;
  };
  packagesUnderTest?: Array<{ node: string; name: string; version: string; sha256: string }>;
  openFindings?: Array<{ id: string; node: string; summary: string }>;
}

export function createConformanceReport(input: ConformanceReportInput) {
  const durationMs = Number(input.durationMs ?? 0);
  const withinBudget = durationMs >= 0 && durationMs < SMOKE_BUDGET_MS;

  const standaloneBrowser = {
    executed: Boolean(input.standaloneBrowser?.executed),
    engine: input.standaloneBrowser?.engine ?? null,
    platform: input.standaloneBrowser?.platform ?? null,
    offlineVerified: Boolean(input.standaloneBrowser?.offlineVerified),
    externalRequests: input.standaloneBrowser?.externalRequests ?? 0,
    uncaughtErrors: input.standaloneBrowser?.uncaughtErrors ?? 0,
    matrix48Passed: Boolean(input.standaloneBrowser?.matrix48Passed),
    contrastPassed: Boolean(input.standaloneBrowser?.contrastPassed),
    a11yPassed: Boolean(input.standaloneBrowser?.a11yPassed),
    zeroShiftPassed: Boolean(input.standaloneBrowser?.zeroShiftPassed),
    visualDiffPassed: Boolean(input.standaloneBrowser?.visualDiffPassed),
    maxVisualDriftRatio: input.standaloneBrowser?.maxVisualDriftRatio ?? null
  };

  const browserAuxiliaryWindow = {
    executed: Boolean(input.browserAuxiliaryWindow?.executed),
    mechanism: input.browserAuxiliaryWindow?.mechanism ?? 'window.open same-origin ownerDocument',
    passed: Boolean(input.browserAuxiliaryWindow?.passed),
    note: 'Exercises multi-document ownerDocument portal, CSS scoping, and Escape focus restoration in browser realm; does not substitute for native Code-OSS Electron AuxiliaryWindow.'
  };

  const nativeCodeOssHost = {
    executed: Boolean(input.nativeCodeOssHost?.executed),
    electronVersion: input.nativeCodeOssHost?.electronVersion ?? null,
    codeOssCommit: input.nativeCodeOssHost?.codeOssCommit ?? null,
    passed: Boolean(input.nativeCodeOssHost?.executed && input.nativeCodeOssHost?.passed),
    status: input.nativeCodeOssHost?.executed
      ? (input.nativeCodeOssHost?.passed ? 'verified_native_host' : 'failed_native_host')
      : 'pending_native_host',
    reason: input.nativeCodeOssHost?.reason ?? 'Not executed in standalone browser CI; requires Code-OSS 1.140.0 Electron host (N15/N16).'
  };

  const standaloneGateReady =
    standaloneBrowser.executed &&
    standaloneBrowser.offlineVerified &&
    standaloneBrowser.externalRequests === 0 &&
    standaloneBrowser.uncaughtErrors === 0 &&
    standaloneBrowser.matrix48Passed &&
    standaloneBrowser.contrastPassed &&
    standaloneBrowser.a11yPassed &&
    standaloneBrowser.zeroShiftPassed &&
    standaloneBrowser.visualDiffPassed &&
    withinBudget;

  return {
    schemaVersion: '1.0.0',
    node: 'N13',
    package: '@gui3/qa',
    version: input.version ?? '0.1.0-alpha.1',
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    smokeBudgetMs: SMOKE_BUDGET_MS,
    durationMs,
    withinSmokeBudget: withinBudget,
    honestScope: {
      standaloneBrowser,
      browserAuxiliaryWindow,
      nativeCodeOssHost
    },
    packagesUnderTest: input.packagesUnderTest ?? [],
    openFindings: input.openFindings ?? [],
    standaloneM4Ready: standaloneGateReady,
    fullMultiHostCertified: standaloneGateReady && nativeCodeOssHost.passed
  };
}

export function formatConformanceMarkdown(report: ReturnType<typeof createConformanceReport>): string {
  const sb = report.honestScope.standaloneBrowser;
  const aux = report.honestScope.browserAuxiliaryWindow;
  const host = report.honestScope.nativeCodeOssHost;

  const lines: string[] = [
    `# GUI3 N13 (@gui3/qa ${report.version}) · Conformance Execution Report`,
    '',
    `- **Generated**: \`${report.generatedAt}\``,
    `- **Smoke Suite Duration**: \`${(report.durationMs / 1000).toFixed(2)}s\` / \`${report.smokeBudgetMs / 1000}s\` budget (\`${report.withinSmokeBudget ? 'PASS' : 'OVER BUDGET'}\` — QA-REQ-005)`,
    `- **Standalone M4 Harness Status**: \`${report.standaloneM4Ready ? 'PASS' : 'FAIL'}\``,
    `- **Full Native Code-OSS Host Certification**: \`${report.fullMultiHostCertified ? 'CERTIFIED' : 'OPEN (Native Host Pending)'}\` (QA-REQ-004)`,
    '',
    '## Execution Scope Delineation (QA-REQ-004)',
    '',
    '| Execution Realm | Executed | Engine / Mechanism | Outcome | Scope Note |',
    '| --- | --- | --- | --- | --- |',
    `| Standalone Browser | ${sb.executed ? 'Yes' : 'No'} | ${sb.engine ?? '—'} (${sb.platform ?? '—'}) | ${sb.executed && report.standaloneM4Ready ? 'PASS' : 'INCOMPLETE'} | 48 N03 combinations, WCAG 2.2 AA contrast/ARIA, 0px shift, offline .woff2 visual diff (${sb.externalRequests} HTTP requests) |`,
    `| Browser Secondary Window | ${aux.executed ? 'Yes' : 'No'} | ${aux.mechanism} | ${aux.executed ? (aux.passed ? 'PASS' : 'FAIL') : 'NOT RUN'} | ${aux.note} |`,
    `| Native Code-OSS Host | ${host.executed ? 'Yes' : 'No'} | ${host.electronVersion ?? 'Code-OSS 1.140.0 Electron'} | ${host.status} | ${host.reason} |`,
    ''
  ];

  if (report.packagesUnderTest.length > 0) {
    lines.push('## Verified Package Tarballs', '', '| Node | Package | Version | SHA-256 |', '| --- | --- | --- | --- |');
    for (const pkg of report.packagesUnderTest) {
      lines.push(`| ${pkg.node} | \`${pkg.name}\` | \`${pkg.version}\` | \`${pkg.sha256}\` |`);
    }
    lines.push('');
  }

  if (report.openFindings.length > 0) {
    lines.push('## Open Policy & Downstream Items', '');
    for (const item of report.openFindings) {
      lines.push(`- **${item.id}** (${item.node}): ${item.summary}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
