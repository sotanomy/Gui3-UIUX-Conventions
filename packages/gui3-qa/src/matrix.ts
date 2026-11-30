export const THEMES = ['light', 'dark', 'hc-light', 'hc-dark'] as const;
export const DENSITIES = ['compact', 'comfortable', 'touch'] as const;
export const RAIL_MODES = ['regular', 'compact'] as const;
export const TAB_MODES = ['regular', 'compact'] as const;

export type Gui3Theme = (typeof THEMES)[number];
export type Gui3Density = (typeof DENSITIES)[number];
export type Gui3RailMode = (typeof RAIL_MODES)[number];
export type Gui3TabMode = (typeof TAB_MODES)[number];

export const SHELL_INDEPENDENT_METRICS: readonly string[] = Object.freeze([
  'activity-bar-width',
  'activity-item-size',
  'activity-icon-size',
  'tab-height',
  'status-bar-height',
  'view-title-height',
  'pane-header-height'
]);

export const MOTION_TOKENS: readonly string[] = Object.freeze([
  'motion-fast',
  'motion-enter',
  'motion-exit'
]);

export interface ModeCombination {
  index: number;
  id: string;
  theme: Gui3Theme;
  density: Gui3Density;
  rail: Gui3RailMode;
  tabs: Gui3TabMode;
  dataset: {
    gui3Theme: Gui3Theme;
    gui3Density: Gui3Density;
    gui3Chrome: Gui3RailMode;
    gui3Tabs: Gui3TabMode;
  };
}

export interface MetricSpec {
  default: number;
  comfortable?: number;
  touch?: number;
  chromeCompact?: number;
  tabsCompact?: number;
  source?: string;
}

export interface WorkbenchContract {
  version?: string;
  metrics: Record<string, MetricSpec>;
}

export interface MatrixReading {
  mode: ModeCombination;
  tokens: Record<string, string>;
}

export interface AxisViolation {
  shellGroup: string;
  metric: string;
  fromDensity: Gui3Density;
  toDensity: Gui3Density;
  expected: string;
  actual: string;
}

export interface MetricFailure {
  modeId: string;
  metric: string;
  expected: string;
  actual: string;
}

export interface MatrixProfileResult {
  modeId: string;
  theme: Gui3Theme;
  density: Gui3Density;
  rail: Gui3RailMode;
  tabs: Gui3TabMode;
  passed: boolean;
  matched: number;
  total: number;
  checks: Array<{ metric: string; expected: string; actual: string; pass: boolean }>;
}

export interface MatrixEvaluationResult {
  combinationsTested: number;
  metricsPerCombination: number;
  totalAssertions: number;
  passedAssertions: number;
  axisDecoupled: boolean;
  axisViolations: AxisViolation[];
  failures: MetricFailure[];
  ok: boolean;
  profiles: MatrixProfileResult[];
}

export function buildModeMatrix(options: {
  themes?: readonly Gui3Theme[];
  densities?: readonly Gui3Density[];
  railModes?: readonly Gui3RailMode[];
  tabModes?: readonly Gui3TabMode[];
} = {}): ModeCombination[] {
  const themes = options.themes ?? THEMES;
  const densities = options.densities ?? DENSITIES;
  const railModes = options.railModes ?? RAIL_MODES;
  const tabModes = options.tabModes ?? TAB_MODES;
  const combinations: ModeCombination[] = [];
  let index = 0;
  for (const theme of themes) {
    for (const density of densities) {
      for (const rail of railModes) {
        for (const tabs of tabModes) {
          combinations.push({
            index: index++,
            id: `${theme}/${density}/rail-${rail}/tabs-${tabs}`,
            theme,
            density,
            rail,
            tabs,
            dataset: {
              gui3Theme: theme,
              gui3Density: density,
              gui3Chrome: rail,
              gui3Tabs: tabs
            }
          });
        }
      }
    }
  }
  return combinations;
}

export function expectedMetricPx(
  metricName: string,
  spec: MetricSpec,
  mode: Pick<ModeCombination, 'density' | 'rail' | 'tabs'>
): string {
  if (!spec || typeof spec.default !== 'number') {
    throw new TypeError(`Invalid N01 metric spec for "${metricName}"`);
  }
  const densityOverride =
    mode.density === 'comfortable'
      ? spec.comfortable
      : mode.density === 'touch'
        ? spec.touch
        : undefined;
  const px =
    (mode.rail === 'compact' ? spec.chromeCompact : undefined) ??
    (mode.tabs === 'compact' ? spec.tabsCompact : undefined) ??
    densityOverride ??
    spec.default;
  return `${px}px`;
}

export function evaluateTokenMatrix(
  readings: readonly MatrixReading[],
  workbenchContract: WorkbenchContract
): MatrixEvaluationResult {
  if (!workbenchContract?.metrics) {
    throw new TypeError('workbenchContract.metrics is required');
  }
  const metricEntries = Object.entries(workbenchContract.metrics);
  const profileResults: MatrixProfileResult[] = [];
  const failures: MetricFailure[] = [];
  let totalAssertions = 0;
  let passedAssertions = 0;

  for (const reading of readings) {
    const { mode, tokens } = reading;
    const checks: Array<{ metric: string; expected: string; actual: string; pass: boolean }> = [];
    for (const [metricName, spec] of metricEntries) {
      totalAssertions++;
      const expected = expectedMetricPx(metricName, spec, mode);
      const tokenKey = `--gui3-${metricName}`;
      const actual = (tokens[tokenKey] ?? tokens[metricName] ?? '').trim();
      const pass = actual === expected;
      if (pass) {
        passedAssertions++;
      } else {
        failures.push({ modeId: mode.id, metric: metricName, expected, actual });
      }
      checks.push({ metric: metricName, expected, actual, pass });
    }
    profileResults.push({
      modeId: mode.id,
      theme: mode.theme,
      density: mode.density,
      rail: mode.rail,
      tabs: mode.tabs,
      passed: checks.every((c) => c.pass),
      matched: checks.filter((c) => c.pass).length,
      total: checks.length,
      checks
    });
  }

  const byShellKey = new Map<string, { baseDensity: Gui3Density; snap: Record<string, string> }>();
  const axisViolations: AxisViolation[] = [];
  for (const reading of readings) {
    const { mode, tokens } = reading;
    const key = `${mode.theme}|${mode.rail}|${mode.tabs}`;
    const snap: Record<string, string> = {};
    for (const m of SHELL_INDEPENDENT_METRICS) {
      snap[m] = (tokens[`--gui3-${m}`] ?? tokens[m] ?? '').trim();
    }
    const baseline = byShellKey.get(key);
    if (!baseline) {
      byShellKey.set(key, { baseDensity: mode.density, snap });
    } else {
      for (const m of SHELL_INDEPENDENT_METRICS) {
        if (baseline.snap[m] !== snap[m]) {
          axisViolations.push({
            shellGroup: key,
            metric: m,
            fromDensity: baseline.baseDensity,
            toDensity: mode.density,
            expected: baseline.snap[m],
            actual: snap[m]
          });
        }
      }
    }
  }

  return {
    combinationsTested: readings.length,
    metricsPerCombination: metricEntries.length,
    totalAssertions,
    passedAssertions,
    axisDecoupled: axisViolations.length === 0,
    axisViolations,
    failures,
    ok: failures.length === 0 && axisViolations.length === 0 && readings.length === 48,
    profiles: profileResults
  };
}

export function verifyReducedMotionTokens(tokens: Record<string, string>): {
  ok: boolean;
  results: Array<{ token: string; actual: string; pass: boolean }>;
} {
  const results = MOTION_TOKENS.map((name) => {
    const raw = (tokens[`--gui3-${name}`] ?? tokens[name] ?? '').trim();
    const zero = raw === '0ms' || raw === '0s' || raw === '0';
    return { token: `--gui3-${name}`, actual: raw, pass: zero };
  });
  return {
    ok: results.every((r) => r.pass),
    results
  };
}
