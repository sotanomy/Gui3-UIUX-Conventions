# GUI3 plugin for Claude Code, Cursor and GitHub Copilot

Written by `node tools/conventions/gui3-conventions.mjs plugins --write` (edit the generator, not these files).

The plugin adds four slash commands. Each is a skill, so the agent also uses it on its own when a request fits.

| Command | What it does |
| --- | --- |
| `/gui3-review <file.html|url|file.tsx|image.png>` | Review a UI against the GUI3 desktop conventions and say what to fix first, with a verdict. |
| `/gui3-rules <question, rule id or words>` | Find and quote the GUI3 rule, checklist item, law, token or atlas that answers a desktop UI question, with its source. |
| `/gui3-tokens [filter, e.g. row, toolbar, focus]` | List GUI3 @gui3/tokens roles with their values at each density, so code uses var(--gui3-*) roles instead of literal sizes and colors. |
| `/gui3-example [what the page is for]` | Give a working example HTML page that follows the GUI3 inside-page standard: a dense register table with toolbar, inspector, readout line and an export dialog, or a form. |

In Claude Code the commands carry the plugin name: `/gui3:gui3-review`.

## Install

| Host | Steps |
| --- | --- |
| Claude Code | `/plugin marketplace add sotanomy/Gui3-UIUX-Conventions`, then `/plugin install gui3@gui3-uiux-conventions` |
| GitHub Copilot CLI | `copilot plugin marketplace add sotanomy/Gui3-UIUX-Conventions`, then `copilot plugin install gui3@gui3-uiux-conventions` |
| VS Code (Copilot) | Add `"chat.plugins.marketplaces": ["sotanomy/Gui3-UIUX-Conventions"]` to your settings, then install **gui3** from the plugins list |
| Cursor | An admin imports this repository as a team marketplace (Dashboard, Plugins, New marketplace, Import from a repository); or copy this folder to `~/.cursor/plugins/local/gui3` and reload the window |

The marketplace files are `.claude-plugin/marketplace.json` (Claude Code, and Copilot), `.github/plugin/marketplace.json` (Copilot) and `.cursor-plugin/marketplace.json` (Cursor) at the repository root.

## Measured checks

The skills carry the rules, so they work in any project. The measured checks (source rules, browser measurements, token lookups) run from a checkout of this repository: inside it they run as they are; elsewhere, set `GUI3_CONVENTIONS_HOME` to the checkout. They need Node 22.13 or newer; `--render` also needs `npm ci` and `npx playwright install chromium` in the checkout.
