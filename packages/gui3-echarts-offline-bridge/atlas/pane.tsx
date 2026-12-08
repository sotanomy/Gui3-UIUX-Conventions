// @gui3/echarts-offline-bridge EditorPane specimen: Apache ECharts 5.6.1 rendering offline to SVG (no CDN, no canvas).
import { useEffect, useRef } from "react";
import { init } from "@gui3/echarts-offline-bridge";

export default function EchartsPane() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const style = getComputedStyle(host.current);
    const fg = style.getPropertyValue("--gui3-editor-fg").trim();
    const chart = init(host.current, null, { renderer: "svg", width: 560, height: 240 });
    chart.setOption({ animation: false, textStyle: { color: fg }, xAxis: { type: "category", data: ["N00", "N02", "N03", "N06", "N10", "N11", "N14"] }, yAxis: { type: "value" },
      series: [{ type: "bar", data: [3, 12, 40, 21, 18, 14, 23], itemStyle: { color: style.getPropertyValue("--gui3-focus-ring").trim() } }] } as never);
    return () => chart.dispose();
  }, []);
  return (
    <section className="g3wb-pane" aria-label="ECharts offline bridge">
      <p className="g3wb-lede">ECharts 5.6.1 bundled offline with the SVG renderer; @gui3/charts uses it through <code>ChartsEngineProvider</code>.</p>
      <div ref={host} className="g3wb-chart" role="img" aria-label="Registry items per package, bar chart" />
    </section>
  );
}
