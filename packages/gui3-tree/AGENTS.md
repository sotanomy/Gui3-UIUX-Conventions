# N08 Tree development

Read the N08 section of the GUI3 small-repository specification and the N01 portable prop grammar before changing the public API. The numerical identity of a domain node is independent of position or DOM lifetime.

Keep immutable snapshot indexing separate from rendering. The tree owns navigation, temporary focus, menu and viewport measurement. The consumer owns domain selection, expansion and commands. Layout belongs to the parent N07 surface. Theme and geometry bind to published N03 tokens. Keep action and glyph adapters compatible with the pinned foundation.

Use the kit root lockfile to install development dependencies. Run source checks, build the npm tarball, install that artifact into the Atlas, and run packed-consumer checks before recording browser evidence. Record visual baseline provenance and the actual native host used. N09 maintains a separate package.
