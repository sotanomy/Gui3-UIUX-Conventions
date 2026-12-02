# ConfiguredTable

Install this downloaded archive in a React 19 application:

```sh
npm install ./table-atlas-configured-table-2.7.3.tgz
```

```tsx
import ConfiguredTable from "@table-atlas/configured-table";

export default function App() {
  return <ConfiguredTable />;
}
```

The default export renders the live recipe with the appearance chosen in the atlas. Pass `defaultRows` to seed independent local records. Pass `rows` and `onRowsChange` for a controlled editable table. Supply stable, unique record IDs. Read-only recipes display the current rows. `look`, `density`, `theme`, `wrap`, and `night` override appearance.

```tsx
import { useState } from "react";
import Table, { type Scene } from "@table-atlas/configured-table";
const seed:Scene[]=[{ id:"field-1", site:"Hạ Long", region:"Asia Pacific", sensor:"Optical", status:"Ready", coverage:480, cloud:14, day:"2026-11-25", owner:"Survey team" }];
export function MyView(){
  const [rows,setRows]=useState(seed);
  return <Table rows={rows} onRowsChange={setRows} />;
}
```

To develop this package, extract it, enter the package folder, run `npm install`, then `npm run preview`. Open the localhost URL printed in the terminal. Run `npm run build` after source edits to rebuild the package. The preview server rebundles source on each browser reload. The endpoint and stream recipes use local fixture adapters.

## Custom controls

Enable Row action buttons and Table control bar in the builder to use these optional slots. Supply renderCellActions to add React controls to each record and renderTableActions to add commands for the filtered, sorted records across all pages.

    <ConfiguredTable renderCellActions={row => <button onClick={() => inspect(row.id)}>Trace</button>} renderTableActions={records => <button onClick={() => report(records)}>Report</button>} />

Add computed fields using extraColumns={[{id:"clear",header:"Clear sky (%)",value:row=>100-row.cloud}]}. A field may define width and render. Supply renderSelectionActions(selectedRows) for bulk operations, renderChart(records) for a chart inside the dialog, and renderDataCell(field,row,standard) to override a built-in cell. Field IDs must be unique and must differ from built-in field names.

Provide inspect and report handlers in your application. Use rows and onRowsChange to persist mutations.

## Code-OSS theme integration

The component includes scoped widget rules adapted from microsoft/vscode 1.140.0. Their source paths and MIT notice are included in THIRD-PARTY-NOTICES.txt. The theme prop accepts light, dark, hc-light and hc-dark. Density accepts compact, comfortable and touch. Existing night, default and comfort inputs remain supported. N03 semantic tokens resolve VS Code host theme variables before standalone colors. In a host that restricts inline styles, import the package’s styles.css export from your application stylesheet and pass injectStyles={false}. The atlas shell is separate from this component.
