# Cross-app container research

Reviewed: 2026-11-19.

Curated extensible starter inventory. Verified container names and explicit facts are separated from author-designed state specimens, geometry and interaction contracts. Not an exhaustive inventory or pixel-perfect clone.

## Slack

Navigation rail + conversation sidebar + message viewport + optional thread pane

Names and behaviors are documentation-backed; these are editable reference specimens rather than captured product screenshots. Plan, preference and release affect availability.

| Container | Role | Sample states | Sources |
| --- | --- | --- | --- |
| Navigation rail | Switch between Home, DMs, Activity and Files. | default, hover, focus, selected | [Slack quick start](https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide) |
| Conversation sidebar | Navigate channels and direct messages within Home. | default, hover, focus, collapsed, expanded, unread | [Slack quick start](https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide), [Slack custom sidebar sections](https://slack.com/help/articles/360043207674-Organize-your-sidebar-with-custom-sections) |
| Sidebar section | Group related conversations under a named section. | expanded, collapsed, hover, focus | [Slack custom sidebar sections](https://slack.com/help/articles/360043207674-Organize-your-sidebar-with-custom-sections) |
| Conversation header | Present the channel name and conversation resource tabs. | default, hover, focus, overflow | [Slack quick start](https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide) |
| Message viewport | Read a channel or DM timeline. | default, hover, focus, unread, loading, empty | [Slack quick start](https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide), [Slack message field](https://slack.com/help/articles/201457107-Send-and-read-messages-in-Slack) |
| Message action toolbar | Expose contextual actions beside a message. | default, hover, focus, menu-open | [Slack threads](https://slack.com/help/articles/115000769927-Use-threads-to-organize-discussions) |
| Thread pane | Keep a focused discussion beside its originating conversation. | default, empty, replying, window-open | [Slack threads](https://slack.com/help/articles/115000769927-Use-threads-to-organize-discussions) |
| Message composer | Compose formatted text with mentions and attachments. | empty, focused, draft, attachment, sending | [Slack quick start](https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide), [Slack message field](https://slack.com/help/articles/201457107-Send-and-read-messages-in-Slack) |
| Search interface | Find messages, files, channels and people. | default, focused, results, empty | [Slack quick start](https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide) |
| Activity view | Review mentions, thread replies and reactions. | detailed, dense, empty, unread | [Slack Activity view](https://slack.com/help/articles/19693583638803-Get-your-work-done-from-the-Activity-view) |

## ChatGPT

History/project sidebar + conversation + composer + optional Canvas

The official help center documents features rather than a stable public component API. Exact controls, labels and placement vary by account, workspace and device.

| Container | Role | Sample states | Sources |
| --- | --- | --- | --- |
| History sidebar | Navigate recent chats and project entry points. | expanded, collapsed, hover, focus | [Finding chats, projects and files](https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt), [ChatGPT projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) |
| Project navigation | Group related conversations, instructions and sources. | default, hover, focus, selected, empty | [ChatGPT projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) |
| Sidebar search | Find existing account content through filtered results. | closed, focused, results, empty | [Finding chats, projects and files](https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt) |
| Project sources | Present source material belonging to a project. | default, empty, loading, error | [ChatGPT projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) |
| Conversation viewport | Read prompts and assistant responses in one thread. | default, streaming, loading, empty | [ChatGPT capabilities overview](https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview) |
| Prompt composer | Enter a request and choose available tools. | empty, focused, draft, tools-open, attachment | [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes), [ChatGPT capabilities overview](https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview) |
| Composer tools menu | Select available tools for the next request. | closed, open, hover, focus | [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) |
| Canvas workspace | Edit writing or code alongside the conversation. | default, selected-text, editing, preview | [ChatGPT capabilities overview](https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview), [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) |
| Canvas toolbar | Access Canvas actions above editable content. | default, hover, focus, overflow | [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) |

## Claude Code

Host editor placement + conversation panel; terminal is a separate surface

Do not conflate Claude web chat with Claude Code, or terminal UI with the VS Code extension. Proposed specimens deliberately separate these surfaces.

| Container | Role | Sample states | Sources |
| --- | --- | --- | --- |
| IDE conversation panel | Host the assistant conversation inside VS Code. | default, loading, empty, error | [Claude Code in VS Code](https://code.claude.com/docs/en/ide-integrations) |
| IDE prompt box | Compose requests and reference workspace files. | empty, focused, draft, mention-open, attachment | [Claude Code in VS Code](https://code.claude.com/docs/en/ide-integrations) |
| IDE sessions list | Find and resume previous coding conversations. | default, hover, selected, filtered, empty | [Claude Code in VS Code](https://code.claude.com/docs/en/ide-integrations) |
| Plan review | Review proposed steps before accepting a plan. | default, editing, accepted | [Claude Code in VS Code](https://code.claude.com/docs/en/ide-integrations) |
| Inline diff review | Inspect proposed or applied source changes in context. | default, selected, accepted, rejected | [Claude Code in VS Code](https://code.claude.com/docs/en/ide-integrations) |
| Permission card | Present a requested action and its approval choices. | pending, approved, denied | [Claude Code Chrome integration](https://code.claude.com/docs/en/chrome) |
| Terminal prompt | Enter interactive commands, multiline requests and shell mode. | empty, editing, history-search, command-completion | [Claude Code interactive mode](https://code.claude.com/docs/en/interactive-mode) |
| Terminal transcript viewer | Expand execution and tool-use details. | collapsed, expanded, scrolling | [Claude Code interactive mode](https://code.claude.com/docs/en/interactive-mode) |
| Terminal task list | Track session work in the terminal. | default, running, complete | [Claude Code interactive mode](https://code.claude.com/docs/en/interactive-mode) |
| Terminal configuration dialog | Adjust terminal preferences through /config. | default, focused, changed, error | [Claude Code settings](https://code.claude.com/docs/en/settings) |

## PhotoCraft

Menu/tool options + tool rail + image canvas + docked panels

UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.

| Container | Role | Sample states | Sources |
| --- | --- | --- | --- |
| Application menu | Access editing, image, layer and window commands. | default, focused, open, disabled | [PhotoCraft UI parity ledger](https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md) |
| Tool rail | Choose selection, painting, type and navigation tools. | default, hover, selected, flyout-open | [PhotoCraft repository](https://github.com/storytold/photocraft) |
| Document canvas | Edit a layered image document. | default, selection, transform, zoomed, empty | [PhotoCraft repository](https://github.com/storytold/photocraft) |
| Layers panel | Manage layers, groups, masks and visibility. | default, selected, group-expanded, hidden, locked | [PhotoCraft repository](https://github.com/storytold/photocraft), [PhotoCraft UI parity ledger](https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md) |
| Properties panel | Edit properties and adjustment parameters. | default, focused, changed, empty | [PhotoCraft UI parity ledger](https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md) |
| History panel | Inspect document edit states and snapshots. | default, selected, snapshot, empty | [PhotoCraft UI parity ledger](https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md) |
| Color / Swatches panel | Choose colors for the active editing context. | default, focused, changed, menu-open | [PhotoCraft UI parity ledger](https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md) |
| Histogram panel | Inspect image tonal distribution. | compact, expanded, all-channels, cached | [PhotoCraft UI parity ledger](https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md) |
| Docked panel group | Switch among a related panel group. | default, active-tab, narrow, overflow | [PhotoCraft UI parity ledger](https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md) |
| Layer Style dialog | Configure live layer effects. | default, preview, changed, cancelled | [PhotoCraft repository](https://github.com/storytold/photocraft) |

## Surfer

Menu/toolbar + scope/variable side panel + waveform viewports + cursor/marker windows

Native and browser builds differ. File reload and some command-file operations are not available in browser builds. State fixtures are examples, not a running waveform engine.

| Container | Role | Sample states | Sources |
| --- | --- | --- | --- |
| Grouped toolbar | Provide file, zoom, navigation and waveform commands. | default, hover, disabled, overflow | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html) |
| Scopes / variables side panel | Browse design scopes and variables. | default, expanded, collapsed, selected, empty | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html), [Surfer theme parameters](https://docs.surfer-project.org/book/configuration/themes/parameters.html) |
| Waveform viewport | Display signal values over simulation time. | default, zoomed, panned, empty, loading | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html) |
| Signal group | Organize waveform items into nested groups. | expanded, collapsed, focused, selected | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html) |
| Command input | Run fuzzy-matched viewer commands. | closed, open, query, results, unavailable | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html) |
| Primary time cursor | Select a simulation time in the waveform. | default, moving, snapped | [Surfer cursors and markers](https://docs.surfer-project.org/book/cursors.html) |
| Marker differences window | Compare marker and cursor time differences. | closed, open, empty, selected | [Surfer cursors and markers](https://docs.surfer-project.org/book/cursors.html) |
| Additional waveform viewport | Inspect more than one waveform time window. | single, split, active | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html) |
| Memory viewer window | Inspect a memory array from a design scope. | closed, open, empty | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html) |
| Log window | Inspect viewer diagnostics. | closed, open, empty, error | [Surfer commands](https://docs.surfer-project.org/book/commands/index.html) |

## Vaporview

Host workbench tree + waveform editor + signal list + main/alt markers

Repository README verifies named features and commands; exact icon geometry and toolbar composition need a pinned source revision or live product review. Remote samples do not connect to a backend.

| Container | Role | Sample states | Sources |
| --- | --- | --- | --- |
| Netlist tree | Browse waveform scopes and variables. | default, expanded, collapsed, selected, filtered | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Netlist search | Find a scope or variable in the design hierarchy. | default, focused, results, empty | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Waveform editor | Display sampled signals and simulation transitions. | default, zoomed, panned, empty | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Signal list | Select, reorder and customize visible signals. | default, selected, dragging, renamed | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Signal group | Group selected waveform signals. | expanded, collapsed, selected | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Main / alt time markers | Measure and navigate simulation timestamps. | main, alternate, moving | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Waveform value search | Locate matching values within a waveform dump. | default, query, match, empty | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Linked terminal output | Navigate from timestamps or instance paths to waveforms. | default, hover, activated | [Vaporview repository](https://github.com/Lramseyer/vaporview) |
| Remote viewer connection | Open a remote waveform using a Surfer surver URL. | default, connecting, connected, error | [Vaporview repository](https://github.com/Lramseyer/vaporview) |

## Maintenance rules

- Pin a source revision when making exact parity claims.
- Preserve documented facts separately from curated specimen behavior.
- Separate container definition identity from consumer instance identity.
- Keep geometry in parent layouts and state fixtures in separate files.
- Record checked date, evidence link and upstream implementation gaps.
- Product acceptance remains pending human review; source checks are not acceptance.
