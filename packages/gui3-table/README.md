# @gui3/table

N10 brings a keyboard-operable, two-axis virtualized register grid into a GUI3 pane. This developer candidate is `0.1.0-alpha.2`. The peer contract includes N03 Tokens, N05 UX Core, N06 Primitives and N07 Containers. A host can add a chart through the `chartDetail` slot. The table and its Atlas run independently of N11.

## Table engine

N10 uses TanStack Table 9.3.1 for local filtering, faceting, multi-column sorting, pagination, and column sizing and pinning. TanStack Virtual handles both viewport axes. The GUI3 adapter defines the search rule (each word may match a different column), exact facet labels and missing-value ordering. Server sources receive the query and return the requested page and total. The host owns edits and chart content. Selection across unloaded pages uses the active search, filters and excluded row IDs.

## Try it offline

Open `artifacts/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html` in a browser. Choose a data source, browse or edit, and single-row or bulk actions. Open the example. The React source tab contains the matching component. The header lets you compare four themes, three densities and a 320 px pane. The server examples use an in-process asynchronous adapter over synthetic register data.

## Install the packed candidate

The npm tarball contains the compiled module, declarations, stylesheet, registry, schemas and icon attribution. The locked developer ZIP also includes the source, offline Atlas, npm tarball, dependency archives, tests and verification tools. From the extracted developer kit, use an empty destination directory.

```sh
node scripts/install-consumer.mjs ../table-consumer artifacts/gui3-table-0.1.0-alpha.2.tgz
```

This builds a private consumer lock and performs a fresh offline npm install with an empty cache. No registry account or registry service is required. To bring the tarball into a host with an existing dependency lock, install the four GUI3 peer archives and its compatible React pair, then add the N10 tarball. The tested GUI3 peer versions are Tokens 0.4.0, UX Core 0.1.0, Primitives 0.1.0-alpha.2 and Containers 0.1.0-alpha.3. The test host uses React and React DOM 19.2.0. The source lock pins TanStack React Table 9.3.1 and TanStack React Virtual 3.14.28.

## Mount a table

The host provides a bounded parent region and chooses the density and theme. The first numeric ID in this example is valid.

```tsx
import { Button } from '@gui3/primitives';
import { DataGrid, type TableColumn } from '@gui3/table';
import '@gui3/tokens/tokens.css';
import '@gui3/table/styles.css';

type Register = { id: number; name: string; value: number };
const rows: Register[] = [
  { id: 0, name: 'CONTROL', value: 1 },
  { id: 1, name: 'STATUS', value: 0 }
];
const columns: TableColumn<Register>[] = [
  { id: 'name', label: 'Register', value: r => r.name, pin: 'start' },
  { id: 'value', label: 'Value', kind: 'number', value: r => r.value },
  { id: 'history', label: 'History', kind: 'chart', value: r => r.value }
];
const source = { mode: 'client', rows } as const;
const rowId = (row: Register) => row.id;

export function RegisterPane() {
  return <section className="gui3-root" data-gui3-theme="light"
    data-gui3-density="compact" style={{height: 400, minWidth: 0}}>
    <DataGrid label="Device registers" columns={columns} source={source}
      getRowId={rowId} selectionMode="bulk"
      slots={{chartDetail: ({row, close}) => <section>
        <h2>{row.name} history</h2>
        <p>Current sample {row.value}</p>
        <Button onCommand={close}>Close</Button>
      </section>}} />
  </section>;
}
```

For editable columns, set `editable: true` and implement `onEdit(row, column, value)`. Apply edits to your own data. Keep unchanged column and data references stable between host renders. To bring a production server, provide `{ mode: 'server', load(query, signal) }`. Resolve with the current page of rows, the total matching count before pagination and optional facet counts. Use the AbortSignal to cancel obsolete work. Reject on failure to expose the Retry control.

## Host actions and state

| Surface | Host contract |
| --- | --- |
| Row keys | `getRowId` returns a unique, immutable string or number. Use the data identity across reload, sort, filter and paging. |
| Explicit bulk selection | The selection descriptor carries selected IDs. |
| Select all matching | The descriptor carries search, filters and excluded IDs. Execute a bulk operation against that predicate on the server, including matching rows on pages that have never been loaded. |
| UI composition | Named slots include `savedViews`, `toolbarActions`, `bulkActions`, `inspector` and `chartDetail`. |
| Chart detail | The host supplies detail content and receives `row`, `column` and `close`. Escape dismisses the dialog and focus returns to the trigger. |
| Registry | Import `@gui3/table/registry/table.registry.json` for eight copyable recipes. Its schema and `node.graph.json` ship alongside it. |
| Extension contracts | Tier 2 defines grouping, aggregation, tree data and faceted-sidebar seams. Tier 3 defines range selection, batch editing and async-cell seams. The declarations describe extension points. |

## Rebuild and verify

Use Node.js 22.13 or later. The recorded build used Node 24.22.3 and npm 11.19.1. The developer kit vendors the original tarballs and uses a portable WebAssembly esbuild binary. Each transitive dependency has a local path and integrity in `package-lock.json`.

```sh
npm ci --offline --no-audit --no-fund
npm run check
npm run build:atlas
npm run pack:candidate
npm run verify:rebuild
npm run verify:packed
```

The rebuild check starts from an empty directory and cache, compares both artifacts byte for byte and installs the rebuilt tarball in a second, independent consumer. The last command needs local Chromium and Playwright-compatible Firefox binaries. Set `CHROMIUM_EXECUTABLE` and `FIREFOX_EXECUTABLE` to supply them, or use browsers already in Playwright’s cache. The build, package tests, Atlas and consumer install can run without browsers. Browser executables are supplied by the test machine. The verification runner creates a separate consumer from the npm tarball, measures its engine-inclusive bundle, checks keyboard behavior and writes browser evidence to `evidence/`. Review the current candidate evidence before promoting M6-Table.

The npm tarball and standalone HTML are written under `artifacts/`.
