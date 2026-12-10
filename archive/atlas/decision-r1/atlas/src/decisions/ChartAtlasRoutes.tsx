import { stableChartRoutes, chartEvidence } from "./chart-atlas-routes.js";

export function ChartAtlasRoutes() {
  return <>
    <nav className="decision-source-links" aria-label="Versioned chart demos">
      {stableChartRoutes.map(route => <a key={route.key} href={"?atlas=" + route.key}>{route.label}</a>)}
      <a href={chartEvidence.registry}>Charts 0.1.0 recipe registry</a>
      <a href={chartEvidence.release}>Charts 0.1.0 release files</a>
    </nav>
    <p className="decision-summary">Both demos use ECharts <code>5.6.0-gui3-offline-bridge</code>. The optional host is an integration example, not a dependency of standalone Table. Browser evidence covers the shipped fixture only. Upstream Apache ECharts replay was not run. M6-Charts and M6-Table remain open.</p>
    <nav className="decision-source-links" aria-label="Chart evidence and historical demos">
      <a href={chartEvidence.preflight}>Iteration 0001 host and bridge preflight</a>
      <a href={chartEvidence.isolatedSample}>Bridge limitation: isolated sample after a gap</a>
      <a href="?atlas=n11">Historical N11 Charts Atlas · 0.1.0-alpha.1</a>
      <a href="?atlas=n10-n11">Historical Table alpha.2 host · Charts 0.1.0-alpha.1</a>
      <a href={chartEvidence.historicalRegistry}>Historical Charts alpha.1 registry</a>
      <a href={chartEvidence.historicalRelease}>Historical Charts alpha.1 Dev files</a>
    </nav>
  </>;
}
