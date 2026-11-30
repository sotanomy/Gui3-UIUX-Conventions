import { BROWSER_A11Y_COLLECTOR_SOURCE, auditAccessibilitySnapshot, type A11yNodeSnapshot } from './a11y.js';
import { BROWSER_HOST_BRIDGE_SOURCE } from './host.js';
import { diffPngBuffers, type VisualDiffOptions, type VisualDiffResult } from './visual.js';

export const WCAG22_AA_AXE_TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa'
] as const;

export interface PlaywrightLikePage {
  evaluate<T = any>(fnOrScript: string | ((...args: any[]) => T), arg?: any): Promise<T>;
  addScriptTag(options: { path: string }): Promise<unknown>;
  screenshot(options?: { animations?: 'disabled' | 'allow'; caret?: 'hide' | 'initial' }): Promise<Buffer>;
}

export async function attachQaHarnessToPage(page: PlaywrightLikePage) {
  await page.evaluate(BROWSER_HOST_BRIDGE_SOURCE);
  return {
    inspect: (payload: Record<string, unknown> = {}) =>
      page.evaluate(
        ([cmd, arg]: [string, Record<string, unknown>]) => (window as any).__gui3QaBridge.executeCommand(cmd, arg),
        ['ui.inspect', payload]
      ),
    execute: (payload: Record<string, unknown>) =>
      page.evaluate(
        ([cmd, arg]: [string, Record<string, unknown>]) => (window as any).__gui3QaBridge.executeCommand(cmd, arg),
        ['engine.execute', payload]
      ),
    auditA11yTree: async () => {
      const snapshot = await page.evaluate<A11yNodeSnapshot[]>(BROWSER_A11Y_COLLECTOR_SOURCE);
      return auditAccessibilitySnapshot(snapshot);
    }
  };
}

export async function runAxeAudit(page: PlaywrightLikePage, axeScriptPath?: string, label: string = 'default') {
  const hasAxe = await page.evaluate(() => typeof (window as any).axe?.run === 'function');
  if (!hasAxe && axeScriptPath) {
    await page.addScriptTag({ path: axeScriptPath });
  }
  const raw = await page.evaluate(async (tags: string[]) => {
    const res = await (window as any).axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return {
      passes: res.passes.length as number,
      violations: res.violations.map((v: any) => ({
        id: String(v.id),
        impact: v.impact as string | undefined,
        help: String(v.help),
        targets: v.nodes.map((n: any) => n.target)
      }))
    };
  }, [...WCAG22_AA_AXE_TAGS]);

  return {
    label,
    ok: raw.violations.length === 0,
    passedRules: raw.passes,
    violations: raw.violations
  };
}

export async function captureAndCompareVisual(
  page: PlaywrightLikePage,
  baselinePngBuffer: Buffer | Uint8Array,
  options: VisualDiffOptions = {}
): Promise<VisualDiffResult> {
  await page.evaluate(() => (document as any).fonts?.ready);
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  const shot = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  return diffPngBuffers(baselinePngBuffer, shot, options);
}
