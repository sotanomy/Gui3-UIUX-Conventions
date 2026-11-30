# N06 primitives

Implement atomic React controls under src/. Keep one public ESM entry per control. N05 owns press, focus, icon and overlay mechanics. N03 owns colors and geometry. Use N04 as a development check. Changes to child controls must work inside both the N06 fixture and an independently sized N07 parent.

Keep command payloads typed, numeric entity IDs stable and selected state controlled by the caller. A button that only renders a glyph owns its accessible name. Include the source and attribution for each additional icon subset.

When adding an export, update package.json, src/index.ts, registry/primitives.registry.json, the consumer type fixture and behavioral tests together. Run npm run check from the package root with the released foundation tarballs installed as described in README.md. Pack the result and exercise the imported public entry from a clean consumer.

The candidate implements all 18 Wave 2 controls. Review docs/control-standard.md before changing a public interaction or adding an export. Re-run the independent consumer fixtures on the packed archive. The measured disabled-color conflict and native host review remain open.
