# `@gui3/patterns` (`0.1.0-alpha.1` · Dev Candidate)

Cross-widget UX recipes for the GUI3 engineering workbench. This first Dev candidate delivers the `MasterDetail` slice (`PAT-REQ-001`, `PAT-REQ-002`, `PAT-REQ-004`) while Gate **M7** remains open for the remaining seven canonical recipes and full gallery/CLI/native-host certification.

## Composed Public Baselines

- `@gui3/tokens@0.4.0` (`N03`)
- `@gui3/ux-core@0.1.0` (`N05`)
- `@gui3/primitives@0.1.0-alpha.2` (`N06`)
- `@gui3/containers@0.1.0-alpha.3` (`N07` — `SplitPane`, `Drawer`, `SidebarViewFrame`)
- `@gui3/tree@0.1.0-alpha.1` (`N08` — `Tree`, `createTreeIndex`, `flattenTree`)
- `@gui3/forms@0.1.0-alpha.1` (`N09` — `PropertyInspector`, `InspectorRow`, `NumericField`, `HexAddressField`, `ValidationSummary`)
- `@gui3/table@0.1.0-alpha.2` (`N10` — `DataGrid`, `createSelectionStore`, `queryRows`, `slots.chartDetail`)
- `@gui3/charts@0.1.0` (`N11` — `@gui3/charts/LineChart` with `renderer="svg"` via `@gui3/echarts-offline-bridge@5.6.0`)

## Usage

```tsx
import { MasterDetail } from '@gui3/patterns';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/tree/styles.css';
import '@gui3/forms/styles.css';
import '@gui3/table/styles.css';
import '@gui3/charts/styles.css';
import '@gui3/patterns/styles.css';

export default function RegisterWorkbench() {
  return (
    <div className="gui3-root" data-gui3-theme="light" data-gui3-density="compact">
      <MasterDetail initialSelectedId={0} chartRenderer="svg" />
    </div>
  );
}
```

## Build & Verification Commands

```bash
npm run build
npm run check
```
