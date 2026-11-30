import json
from pathlib import Path
base=Path('/workspace/sites/ui-container-atlas/research')
sources=[
{'id':'slack-start','title':'Slack quick start','url':'https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide','ref':'turn409169188view1','evidence':'Sidebar, channel header, conversation tabs, message field, search/create/profile'},
{'id':'slack-sections','title':'Slack custom sidebar sections','url':'https://slack.com/help/articles/360043207674-Organize-your-sidebar-with-custom-sections','ref':'turn519335146search1','evidence':'Custom channel/DM/app sections; paid-plan scope'},
{'id':'slack-threads','title':'Slack threads','url':'https://slack.com/help/articles/115000769927-Use-threads-to-organize-discussions','ref':'turn346739086search5','evidence':'Hover message to expose reply action; open thread in a separate window'},
{'id':'slack-keyboard','title':'Slack keyboard navigation','url':'https://slack.com/help/articles/115003340723-Navigate-Slack-with-your-keyboard','ref':'turn519335146search10','evidence':'Section focus and keyboard conversation/thread navigation'},
{'id':'slack-activity','title':'Slack Activity view','url':'https://slack.com/help/articles/19693583638803-Get-your-work-done-from-the-Activity-view','ref':'turn519335146search11','evidence':'Detailed and dense activity views'},
{'id':'slack-messages','title':'Slack message field','url':'https://slack.com/help/articles/201457107-Send-and-read-messages-in-Slack','ref':'turn519335146search13','evidence':'Attachment/formatting controls; unread conversation indication'},
{'id':'chatgpt-projects','title':'ChatGPT projects','url':'https://help.openai.com/en/articles/10169521-projects-in-chatgpt','ref':'turn519335146search3','evidence':'Project sidebar, project chat and source files'},
{'id':'chatgpt-search','title':'Finding chats, projects and files','url':'https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt','ref':'turn346739086search0','evidence':'Sidebar search, result filters and keyboard shortcut'},
{'id':'chatgpt-capabilities','title':'ChatGPT capabilities overview','url':'https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview','ref':'turn503344258search2','evidence':'Conversation tools and editable Canvas workspace'},
{'id':'chatgpt-release','title':'ChatGPT release notes','url':'https://help.openai.com/en/articles/6825453-chatgpt-release-notes','ref':'turn346739086search3','evidence':'Canvas toolbar and composer tools; layout may change by availability'},
{'id':'claude-ide','title':'Claude Code in VS Code','url':'https://code.claude.com/docs/en/ide-integrations','ref':'turn472625447view3','evidence':'Prompt box, sessions, plans, inline diffs and editor/side-panel placement'},
{'id':'claude-terminal','title':'Claude Code interactive mode','url':'https://code.claude.com/docs/en/interactive-mode','ref':'turn217606775view2','evidence':'Terminal prompt, transcript, command/history input, task list and diff panel'},
{'id':'claude-settings','title':'Claude Code settings','url':'https://code.claude.com/docs/en/settings','ref':'turn503344258search1','evidence':'Terminal /config UI and settings error dialog; distinct from extension settings'},
{'id':'claude-browser','title':'Claude Code Chrome integration','url':'https://code.claude.com/docs/en/chrome','ref':'turn503344258search0','evidence':'Browser permission card inside VS Code chat'},
{'id':'photocraft-readme','title':'PhotoCraft repository','url':'https://github.com/storytold/photocraft','ref':'turn217606775view0','evidence':'Native Rust image editor, tools, layered canvas, adjustment and style dialogs'},
{'id':'photocraft-parity','title':'PhotoCraft UI parity ledger','url':'https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md','ref':'turn346739086search6','evidence':'Dock tab inventory and implemented/partial/missing distinctions'},
{'id':'surfer-home','title':'Surfer official site','url':'https://surfer-project.org/','ref':'turn472625447view1','evidence':'Desktop and browser waveform viewer; browser feature differences'},
{'id':'surfer-commands','title':'Surfer commands','url':'https://docs.surfer-project.org/book/commands/index.html','ref':'turn409169188view3','evidence':'Scopes/variables side panel, command input, toolbar groups, viewports, memory viewer'},
{'id':'surfer-markers','title':'Surfer cursors and markers','url':'https://docs.surfer-project.org/book/cursors.html','ref':'turn409169188view2','evidence':'Cursor snapping, numbered markers and marker differences window'},
{'id':'surfer-themes','title':'Surfer theme parameters','url':'https://docs.surfer-project.org/book/configuration/themes/parameters.html','ref':'turn519335146search24','evidence':'Hierarchy icon and waveform color configuration'},
{'id':'vaporview-readme','title':'Vaporview repository','url':'https://github.com/Lramseyer/vaporview','ref':'turn217606775view1','evidence':'Netlist search, waveform signal groups, main/alt markers, terminal links and remote view'},
]
S={x['id']:x for x in sources}
def c(id,label,family,purpose,source,states=None,verified=None,notes=None):
 return {'id':id,'label':label,'family':family,'purpose':purpose,'sourceIds':source.split(','),'evidence':'documented-container','specimenStates':states or ['default','hover','focus','empty'],'stateProvenance':'Curated reference specimens; upstream state facts are recorded separately.','verifiedStateFacts':verified or [],'designNotes':notes or []}
apps=[
{'id':'slack','label':'Slack','surface':'Desktop / web','layout':'Navigation rail + conversation sidebar + message viewport + optional thread pane','sourceIds':['slack-start','slack-threads'],'limitations':'Names and behaviors are documentation-backed; these are editable reference specimens rather than captured product screenshots. Plan, preference and release affect availability.','containers':[
c('slack-navigation','Navigation rail','navigation','Switch between Home, DMs, Activity and Files.','slack-start',['default','hover','focus','selected']),
c('slack-sidebar','Conversation sidebar','navigation','Navigate channels and direct messages within Home.','slack-start,slack-sections',['default','hover','focus','collapsed','expanded','unread'],['Custom sections can contain channels, DMs and apps on paid plans.']),
c('slack-section','Sidebar section','disclosure','Group related conversations under a named section.','slack-sections',['expanded','collapsed','hover','focus']),
c('slack-header','Conversation header','toolbar','Present the channel name and conversation resource tabs.','slack-start',['default','hover','focus','overflow']),
c('slack-messages','Message viewport','content','Read a channel or DM timeline.','slack-start,slack-messages',['default','hover','focus','unread','loading','empty']),
c('slack-message-actions','Message action toolbar','overlay','Expose contextual actions beside a message.','slack-threads',['default','hover','focus','menu-open'],['Hovering a message exposes the Reply in thread action.']),
c('slack-thread','Thread pane','detail','Keep a focused discussion beside its originating conversation.','slack-threads',['default','empty','replying','window-open'],['A thread can open in a separate desktop window.']),
c('slack-composer','Message composer','input','Compose formatted text with mentions and attachments.','slack-start,slack-messages',['empty','focused','draft','attachment','sending']),
c('slack-search','Search interface','search','Find messages, files, channels and people.','slack-start',['default','focused','results','empty']),
c('slack-activity','Activity view','feed','Review mentions, thread replies and reactions.','slack-activity',['detailed','dense','empty','unread'])]},
{'id':'chatgpt','label':'ChatGPT','surface':'Web','layout':'History/project sidebar + conversation + composer + optional Canvas','sourceIds':['chatgpt-projects','chatgpt-search','chatgpt-release'],'limitations':'The official help center documents features rather than a stable public component API. Exact controls, labels and placement vary by account, workspace and device.','containers':[
c('chatgpt-sidebar','History sidebar','navigation','Navigate recent chats and project entry points.','chatgpt-search,chatgpt-projects',['expanded','collapsed','hover','focus']),
c('chatgpt-projects','Project navigation','navigation','Group related conversations, instructions and sources.','chatgpt-projects',['default','hover','focus','selected','empty']),
c('chatgpt-search','Sidebar search','search','Find existing account content through filtered results.','chatgpt-search',['closed','focused','results','empty'],['Ctrl+K / Cmd+K opens sidebar Search on the web.']),
c('chatgpt-project-sources','Project sources','content','Present source material belonging to a project.','chatgpt-projects',['default','empty','loading','error']),
c('chatgpt-conversation','Conversation viewport','content','Read prompts and assistant responses in one thread.','chatgpt-capabilities',['default','streaming','loading','empty']),
c('chatgpt-composer','Prompt composer','input','Enter a request and choose available tools.','chatgpt-release,chatgpt-capabilities',['empty','focused','draft','tools-open','attachment']),
c('chatgpt-tools','Composer tools menu','overlay','Select available tools for the next request.','chatgpt-release',['closed','open','hover','focus']),
c('chatgpt-canvas','Canvas workspace','editor','Edit writing or code alongside the conversation.','chatgpt-capabilities,chatgpt-release',['default','selected-text','editing','preview']),
c('chatgpt-canvas-toolbar','Canvas toolbar','toolbar','Access Canvas actions above editable content.','chatgpt-release',['default','hover','focus','overflow'])]},
{'id':'claude-code','label':'Claude Code','surface':'Terminal + VS Code extension','layout':'Host editor placement + conversation panel; terminal is a separate surface','sourceIds':['claude-ide','claude-terminal'],'limitations':'Do not conflate Claude web chat with Claude Code, or terminal UI with the VS Code extension. Proposed specimens deliberately separate these surfaces.','containers':[
c('claude-panel','IDE conversation panel','content','Host the assistant conversation inside VS Code.','claude-ide',['default','loading','empty','error']),
c('claude-prompt','IDE prompt box','input','Compose requests and reference workspace files.','claude-ide',['empty','focused','draft','mention-open','attachment']),
c('claude-sessions','IDE sessions list','navigation','Find and resume previous coding conversations.','claude-ide',['default','hover','selected','filtered','empty']),
c('claude-plan','Plan review','review','Review proposed steps before accepting a plan.','claude-ide',['default','editing','accepted']),
c('claude-diff','Inline diff review','review','Inspect proposed or applied source changes in context.','claude-ide',['default','selected','accepted','rejected']),
c('claude-permission','Permission card','overlay','Present a requested action and its approval choices.','claude-browser',['pending','approved','denied'],['VS Code browser-action permissions appear as cards in the chat panel.']),
c('claude-terminal-prompt','Terminal prompt','input','Enter interactive commands, multiline requests and shell mode.','claude-terminal',['empty','editing','history-search','command-completion']),
c('claude-transcript','Terminal transcript viewer','content','Expand execution and tool-use details.','claude-terminal',['collapsed','expanded','scrolling'],['Ctrl+O toggles the transcript viewer.']),
c('claude-task-list','Terminal task list','feed','Track session work in the terminal.','claude-terminal',['default','running','complete']),
c('claude-config','Terminal configuration dialog','dialog','Adjust terminal preferences through /config.','claude-settings',['default','focused','changed','error'],['The terminal /config UI is separate from the VS Code chat panel.'])]},
{'id':'photocraft','label':'PhotoCraft','surface':'Native desktop','layout':'Menu/tool options + tool rail + image canvas + docked panels','sourceIds':['photocraft-readme','photocraft-parity'],'limitations':'UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.','containers':[
c('photocraft-menu','Application menu','navigation','Access editing, image, layer and window commands.','photocraft-parity',['default','focused','open','disabled'],['Alt/F10 and arrow-key menu navigation are documented; macOS uses the native menu bar.']),
c('photocraft-tools','Tool rail','toolbar','Choose selection, painting, type and navigation tools.','photocraft-readme',['default','hover','selected','flyout-open']),
c('photocraft-canvas','Document canvas','editor','Edit a layered image document.','photocraft-readme',['default','selection','transform','zoomed','empty']),
c('photocraft-layers','Layers panel','tree','Manage layers, groups, masks and visibility.','photocraft-readme,photocraft-parity',['default','selected','group-expanded','hidden','locked']),
c('photocraft-properties','Properties panel','detail','Edit properties and adjustment parameters.','photocraft-parity',['default','focused','changed','empty']),
c('photocraft-history','History panel','feed','Inspect document edit states and snapshots.','photocraft-parity',['default','selected','snapshot','empty']),
c('photocraft-color','Color / Swatches panel','input','Choose colors for the active editing context.','photocraft-parity',['default','focused','changed','menu-open']),
c('photocraft-histogram','Histogram panel','chart','Inspect image tonal distribution.','photocraft-parity',['compact','expanded','all-channels','cached']),
c('photocraft-dock','Docked panel group','tabs','Switch among a related panel group.','photocraft-parity',['default','active-tab','narrow','overflow'],[],['Dock regrouping and neighbor-pushing resize are partial in upstream ledger; OS-window tear-off is missing.']),
c('photocraft-layer-style','Layer Style dialog','dialog','Configure live layer effects.','photocraft-readme',['default','preview','changed','cancelled'])]},
{'id':'surfer','label':'Surfer','surface':'Native desktop + browser','layout':'Menu/toolbar + scope/variable side panel + waveform viewports + cursor/marker windows','sourceIds':['surfer-home','surfer-commands','surfer-markers'],'limitations':'Native and browser builds differ. File reload and some command-file operations are not available in browser builds. State fixtures are examples, not a running waveform engine.','containers':[
c('surfer-toolbar','Grouped toolbar','toolbar','Provide file, zoom, navigation and waveform commands.','surfer-commands',['default','hover','disabled','overflow']),
c('surfer-hierarchy','Scopes / variables side panel','tree','Browse design scopes and variables.','surfer-commands,surfer-themes',['default','expanded','collapsed','selected','empty'],['Hierarchy style may show separate panes or a combined tree.']),
c('surfer-waveform','Waveform viewport','editor','Display signal values over simulation time.','surfer-commands',['default','zoomed','panned','empty','loading']),
c('surfer-groups','Signal group','disclosure','Organize waveform items into nested groups.','surfer-commands',['expanded','collapsed','focused','selected']),
c('surfer-command','Command input','search','Run fuzzy-matched viewer commands.','surfer-commands',['closed','open','query','results','unavailable'],['Space opens command input; available commands depend on loaded data and build.']),
c('surfer-cursor','Primary time cursor','overlay','Select a simulation time in the waveform.','surfer-markers',['default','moving','snapped'],['Primary-button placement snaps to a nearby transition.']),
c('surfer-markers','Marker differences window','detail','Compare marker and cursor time differences.','surfer-markers',['closed','open','empty','selected'],['show_marker_window opens the marker differences window.']),
c('surfer-multiview','Additional waveform viewport','split','Inspect more than one waveform time window.','surfer-commands',['single','split','active']),
c('surfer-memory','Memory viewer window','detail','Inspect a memory array from a design scope.','surfer-commands',['closed','open','empty']),
c('surfer-logs','Log window','feed','Inspect viewer diagnostics.','surfer-commands',['closed','open','empty','error'])]},
{'id':'vaporview','label':'Vaporview','surface':'VS Code extension','layout':'Host workbench tree + waveform editor + signal list + main/alt markers','sourceIds':['vaporview-readme'],'limitations':'Repository README verifies named features and commands; exact icon geometry and toolbar composition need a pinned source revision or live product review. Remote samples do not connect to a backend.','containers':[
c('vaporview-netlist','Netlist tree','tree','Browse waveform scopes and variables.','vaporview-readme',['default','expanded','collapsed','selected','filtered']),
c('vaporview-search','Netlist search','search','Find a scope or variable in the design hierarchy.','vaporview-readme',['default','focused','results','empty'],['Ctrl/Cmd+F searches the netlist.']),
c('vaporview-waveform','Waveform editor','editor','Display sampled signals and simulation transitions.','vaporview-readme',['default','zoomed','panned','empty']),
c('vaporview-signals','Signal list','tree','Select, reorder and customize visible signals.','vaporview-readme',['default','selected','dragging','renamed']),
c('vaporview-groups','Signal group','disclosure','Group selected waveform signals.','vaporview-readme',['expanded','collapsed','selected']),
c('vaporview-markers','Main / alt time markers','overlay','Measure and navigate simulation timestamps.','vaporview-readme',['main','alternate','moving']),
c('vaporview-value-search','Waveform value search','search','Locate matching values within a waveform dump.','vaporview-readme',['default','query','match','empty']),
c('vaporview-terminal-links','Linked terminal output','content','Navigate from timestamps or instance paths to waveforms.','vaporview-readme',['default','hover','activated'],['Ctrl+click follows a timestamp or netlist path link.']),
c('vaporview-remote','Remote viewer connection','dialog','Open a remote waveform using a Surfer surver URL.','vaporview-readme',['default','connecting','connected','error'],['Command: vaporview.openRemoteViewer.'])]}
]
result={'schemaVersion':'1.0.0','reviewedAt':'2026-11-19','scopeNote':'Curated extensible starter inventory. Verified container names and explicit facts are separated from author-designed state specimens, geometry and interaction contracts. Not an exhaustive inventory or pixel-perfect clone.','sources':sources,'apps':apps,'proposedReferenceContract':{'interaction':'Every specimen target exposes an inspectable definition ID, semantic role, parent region, state and intended action. Hover and keyboard focus reveal equivalent inspector content; click pins it.','overflow':'Parent owns placement and allocation. Each container declares local scroll, truncation and minimum-size behavior.','designExport':'Export requirements as editable Markdown or JSON; include app, surface, container path, behavior, states, keyboard/focus, overflow and upstream source URLs.','stateCoverage':['default','hover','focus','selected','open','disabled','loading','empty','error'],'stateCoverageNote':'Applicability varies by component. Presence in a specimen is not a claim that upstream implements that state.'}}
(base/'cross-app-research.json').write_text(json.dumps(result,indent=2)+'\n')
lines=['# Cross-app container research','',f'Reviewed: {result["reviewedAt"]}.', '',result['scopeNote'],'']
for a in apps:
 lines += ['## '+a['label'],'',a['layout'],'',a['limitations'],'','| Container | Role | Sample states | Sources |','| --- | --- | --- | --- |']
 for x in a['containers']:
  links=', '.join('['+S[s]['title']+']('+S[s]['url']+')' for s in x['sourceIds'])
  lines.append('| '+x['label']+' | '+x['purpose']+' | '+', '.join(x['specimenStates'])+' | '+links+' |')
 lines+=['']
lines += ['## Maintenance rules','','- Pin a source revision when making exact parity claims.','- Preserve documented facts separately from curated specimen behavior.','- Separate container definition identity from consumer instance identity.','- Keep geometry in parent layouts and state fixtures in separate files.','- Record checked date, evidence link and upstream implementation gaps.','- Product acceptance remains pending human review; source checks are not acceptance.','']
(base/'cross-app-research.md').write_text('\n'.join(lines))
print(json.dumps({'apps':len(apps),'containers':sum(len(a['containers']) for a in apps),'files':['cross-app-research.json','cross-app-research.md']}))
