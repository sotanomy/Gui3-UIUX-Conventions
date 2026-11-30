# React Table foundation starter

Run `npm install` and `npm run build` from this directory. Open `preview.html` for the client and manual-server examples. The generated preview also runs offline.

Start with `src/core/create-app-table.ts`. The client hook opts into local row models. The server hook delegates search, ordering and paging to the consumer. Pass a stable `load(query, signal)` callback to ServerExample and return a page of rows and the filtered total. Its included in-memory adapter demonstrates search and paging. Keep record IDs stable and sort before slicing when extending the adapter.

Look in `src/core/features.ts` for static feature registration, `src/core/meta.ts` for local metadata, and `src/state/query.ts` for cancellation and stale response handling. The client demonstration subscribes each selection checkbox to its own record. Measure render commits in the consuming app before assigning performance budgets.

The composed table with Code-OSS controls and reusable package generation is in the atlas. This smaller starter demonstrates the hook and data boundaries independently.
