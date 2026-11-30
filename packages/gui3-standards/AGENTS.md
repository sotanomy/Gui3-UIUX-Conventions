# Working in gui3-standards

N01 defines GUI3 view contracts. Read `contracts/workbench.json`, the affected consumer and its current fixture before proposing a change.

1. Locate the owner. The host owns chrome, N02 owns glyphs and font binaries, N03 emits tokens, and component packages own behavior. A standard should identify an actual consumer and the behavior it must preserve.
2. Follow the pinned native source for host measurements, and the project atlas and component requirements for GUI3 placements. Label any new value with its source and affected profile. Keep shell compactness, tab height and content density independently selectable.
3. Prefer an existing role or host contribution. Use a native platform feature for an uncovered case before adding a wrapper or dependency. Measure the integrated result through the same entry point the downstream consumer uses. [Ponytail](https://github.com/DietrichGebert/ponytail)
4. For portable React, follow `docs/portable-react-props.md`. Parent layout owns allocation, collapse and overflow. Keep child internals independent. Preserve source glyph shapes, attribution, theme inheritance and keyboard access.
5. Run `npm run check`. For a changed metric, run the cross-package check in the README against the N03 sources and rebuild any affected previews. Distinguish technical verification from product approval. Keep all N01 dependency sections empty.
6. Follow [conformance and change review](docs/conformance.md) for source provenance, named consumers, deprecations and the checks that remain with N04, N15 or N16. When a deliberate shortcut has a known ceiling, place `shortcut: <the limit>, <when to upgrade>` beside the implementation.
