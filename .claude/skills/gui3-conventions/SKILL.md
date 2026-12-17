---
name: gui3-conventions
description: Look up, ask about, check against and get an example of the GUI3 UIUX conventions (inside pages, the pro-desktop checklist, the ten laws, @gui3/tokens roles, atlases). Use it before you design, build or review a GUI3 page, when someone asks "what is the GUI3 rule for …", "how tall is a row", "is this page right", or wants a starting HTML page.
argument-hint: "find|rule|ask|suggest|example|tokens <args>"
---

# GUI3 conventions

One zero-dependency Node command answers from the repository's own rules, so you never answer from memory:

```sh
node tools/conventions/gui3-conventions.mjs <command> [args]
npm run -s conventions -- <command> [args]      # same thing
```

Run it from the repository root. It needs the repository's Node (22.13 or newer) and nothing installed. Add `--json` to any command for structured output.

If the user typed `/gui3-conventions <args>`, run the command with `$ARGUMENTS` and answer from its output.

## Pick the command

For a question, start with `find`: its token hits carry the values at every density. Use `rule <id>` for the full text of a hit, and `ask` when the question needs several passages read together.

| The user wants | Run | Then |
| --- | --- | --- |
| the rule for a topic ("toolbar height", "full width buttons", "empty state") | `find <words>` | Quote the top rules with their `path:line`. Narrow with `--kind checklist,law,token,doc,atlas,container`. |
| one rule in full (`page-density`, `LAW-4`, `control-height`, atlas `19`) | `rule <id>` | Give its prefer / avoid / verify text or value. Exit 1 means not found; it prints the closest ids. |
| an answer to a question | `ask "<question>"` | Answer **only** from the printed passages and cite each `path:line`. If they do not answer it, say so. |
| a review of a file or a snippet | `suggest <file>` or `echo '<html>' \| … suggest -` | List each finding with its line, fix and rule. `--strict` exits 1 when anything is found. `suggest --rules` lists what it checks. Add `--as page.tsx` for a piped TSX or CSS snippet. |
| a verdict on a rendered page, a URL or a screenshot, or "how can this look better" | the `gui3-ui-review` skill | It measures the page in a browser and applies the visual rubric. |
| advice before building a page | `suggest --describe "<what the page shows and does>"` | Give the anatomy, density and checklist items it prints, then offer `example`. |
| an example HTML page | `example table` or `example form` | Add `--out <file>.html`. Options: `--density dense\|compact\|comfortable\|touch`, `--theme light\|dark\|hc-dark\|hc-light\|auto`, `--link-tokens`. |
| token roles and values | `tokens [filter] [--group shell\|layout\|icon\|type\|density\|motion\|layer\|palette]` | Use the role name, never the value. |

## Rules for your answer

- The command output is the source. Cite `path:line` (or the rule id) for every rule you state. Don't add rules it did not print.
- In code, use token roles (`var(--gui3-control-height)`), never pixel or colour values. In an answer to a person, give both: "24 px in Dense, `var(--gui3-control-height)`".
- After you write or change a page, run `suggest` on it and fix every finding. "No findings" means none of the `suggest --rules` patterns matched, not that the page is right: `suggest` reads lines, not the rendered page. Also check the rules `find` returns for the page, and by hand: keyboard only, a 320 px pane, high contrast and a long translated label (`packages/gui3-standards/docs/inside-pages.md#review-a-page`).
- `example` pages are standalone HTML for prototypes and reviews. In the workbench, build with `@gui3/primitives` and the inside-page kit (`packages/gui3-atlas-framework/core/inside-page`) instead of copying their CSS.
- Atlas work still follows `docs/atlas-development.md` and the laws in `.agent/CONSTITUTION.md`.

## Examples

```sh
node tools/conventions/gui3-conventions.mjs find "toolbar height dense"
node tools/conventions/gui3-conventions.mjs rule command-emphasis
node tools/conventions/gui3-conventions.mjs ask "How should an empty table look?"
node tools/conventions/gui3-conventions.mjs suggest packages/gui3-tokens/atlas/pane.tsx
node tools/conventions/gui3-conventions.mjs suggest --describe "a settings page for a serial port"
node tools/conventions/gui3-conventions.mjs example table --density dense --theme dark --out /tmp/registers.html
node tools/conventions/gui3-conventions.mjs tokens row --group density
```
