# GUI3 shared execution context v6

Build compact engineering tools for the GUI3 Code-OSS workbench. A user should be able to inspect data, act from the keyboard, change focus or window, and return to the exact item they were reviewing. Apply the contract for the package named in your assignment. The planner owns scope and shared decisions. Each executor owns one bounded result and writes working files and evidence into the Drive folder in its assignment.

Authority and source files  
Resolve standards and release pins from the Latest Standard release index. Resolve package scope, dependency edges and gates from the master delivery index and the package’s node.graph.json. Use Dev for the actual candidate, package archive and dated evidence. A graph or proposal establishes planned scope. Candidate identity comes from the delivered archive and its manifest. Record the file ID, package name, version and checksum used for any test that will support a publication decision.  
Latest Standard release index • [https\://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit](../../../../latest-standard/00.-gui3-latest-standard-release-index.md)  
Master delivery index and foundation specs • [https\://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy\_UHgTQbOfjpDrWNN0w/edit](../../../../latest-standard/gui3-plans-specs/00.-gui3-master-small-repo-delivery-index-foundation-specs-n00-n02-n04.md)  
Dev package and Atlas index • [https\://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit](../../../../dev/00.-gui3-dev-package-and-atlas-index.md)  
Use design references to understand an interaction, then implement it with GUI3 geometry, tokens and focus rules. Refer to a particular catalog entry when it explains a design choice.  
UI/UX reference catalog • [https\://docs.google.com/document/d/18sCXFEhfdviPyPFlL\_eRiiIkV3xZF9f1dOPz\_JKSV8E/edit](../../../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md)

Workbench conventions  
Use the released geometry contract for toolbar, sidebar, list and editor surfaces. Keep rows compact, align actions consistently, and test narrow layouts with real labels. In the host, resolve the relevant \--vscode-\* variables. In standalone previews, use the released semantic token fallbacks. Check GitHub Light Default, One Dark Pro, HC Light and HC Dark where the assignment changes presentation. Test real keyboard entry, movement, activation and Escape. On dismissal, restore focus to the invoking control in the correct window. Keep a valid numeric ID of zero intact. Record the trigger, actual focused element and window when reporting a focus defect.  
Geometry contract • [https\://drive.google.com/file/d/14oxtaP9GeAmGQ46I54uAhoBhUbtu6W98/view](../../../../latest-standard/gui3-standards/workbench.json)  
Token registry • [https\://drive.google.com/file/d/19JSSqSCK9OoG0gaZNEpMnGNPjo7nZmiF/view](../../../../latest-standard/gui3-tokens/tokens.registry.json)  
Desktop review checklist • [https\://drive.google.com/file/d/1Gn4nSiqJ5Ztd4W4CAQu78EYwkdNujwvw/view](../../../../latest-standard/gui3-standards/GUI3-Desktop-Review-Checklist.md)  
Workbench development workflow • [https\://drive.google.com/file/d/1VuooWjL5n4sjqV9UKW8jQnjZnzXNzoOs/view](../../../skills/gui3-apply-workbench-development-conventions/SKILL.md)

Candidate and release conventions  
Use the installed public entry points of the exact packed candidate. Resolve peers against the release pins and record dependency versions. Exercise the normal consumer path in a clean workspace. For a standalone demo, open the distributed entry point with external network access blocked and record failed requests, console errors, actions and visible results. Preserve existing routes, prior candidate archives, sharing settings and independent gate decisions. Publish only to destinations named in the assignment. A successful scenario supplies evidence for its own scope. Carry forward open gates and untested cases explicitly.  
One offline Atlas per installable package  
In Dev, stage a runnable offline Atlas for each installable package and independently versioned bridge. Identify the exact npm name, version and tarball SHA-256. Include a real input, action, observable output, verified scope and open gates. Independent QA repeats the scenario from the packaged entry offline and keeps its evidence in Dev. For a build selected for consumer use, file its current runnable demo and required assets beside its package in Latest. The Demo Atlases register links to each owning entry. A package-owned, adopted design guide has a separate label and location. For Table, the adopted design guide is gui3-table/gui3-table-atlas. Link to research and held previews at their owners.  
Versioned candidate verification workflow • [https\://drive.google.com/file/d/1EuxbESFq1s\_-jeT1qumz1-xSxGi2FkFj/view](../../../skills/gui3-build-and-verify-versioned-dev-candidates/SKILL.md)  
Release pin and promotion workflow • [https\://drive.google.com/file/d/1EDfadUZK2\_JfcYtqAIwWwT1wDWt8TXJG/view](../../../skills/gui3-maintain-latest-standard-and-release-pins/SKILL.md)

Four-folder synchronization and package promotion  
Use the package reconciliation register to trace Dev, Ideas / References, Control and Latest Standard. Match source and consumer by Drive ID, revision or hash. Dev owns candidate kits, test runs, reproducers, superseded builds and rejected work. Ideas / References owns research. Control owns assignments, selection decisions and historical receipts. Latest Standard owns current normative specifications, selected consumer builds and their usage instructions. Link to each owning source. One assigned writer verifies each changed destination.  
File a package in Latest only when a selection record names the consumer task, independently demonstrated working scope, exact npm name, version, archive SHA-256, evidence link, host compatibility and selection owner. A working alpha may be selected for a named use. A newer Dev build triggers review. Until the owner selects a replacement, retain the current selection. Formal maturity requires its own decision. File only the selected tarball, runnable demo and its required assets, current usage or API guide, current editable source or its supported repository delivery, and essential locks or declared compatibility dependencies. Exclude candidate kits, raw QA, research, rejected or superseded material and historic copies from the current package. Link to Dev, References, Control or the archive for those records. On an authorized release compare the selected consumer files with the ZIP, verify the destination, byte count and hashes, and record exceptions. Use earlier receipts to reproduce the distribution they describe.  
Ideas / References • [https\://drive.google.com/drive/folders/1VFfsKag7QQQ0RI4eru8j1Ku-RpJhQqJr](../../../../ideas)  
Release ZIP destination • [https\://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM](../../../../latest-standard/releases)  
Package reconciliation register • [https\://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
Git repository delivery for gui3-uiux-conventions  
Each final release includes the working distribution, a repository-root source ZIP and a self-contained Git bundle in Latest Standard/releases. Freeze a commit on main, create a versioned release tag for that commit, and derive both source artifacts from its tracked tree. Keep package versions and their maturity decisions from the runtime release manifest. Document the origin and ancestry of the release commit when a handoff starts from recovered source.  
A fresh unzip opens on the tracked repository layout. Keep the root README, manifest, tools and documented project checks alongside stable package, example, Atlas, tooling and asset paths. Include applicable locks, fixtures, generators, licenses and editable inputs. Name the owners and origins of compatibility sources and references, record missing inputs and build limits, and keep unselected or held candidates in Dev. Exclude local .git directories, credentials, caches and private checkout settings.  
Validate a freshly extracted ZIP and a fresh offline clone of the bundle. Check main and the peeled version tag against the recorded commit, compare tracked paths and content with the exact Git tree, and run the documented root checks in both copies. Verify executable or symlink metadata where the platform supports it. In the root README, show how to fetch a namespaced ref into an existing clone, inspect git diff and git log, and merge or selectively apply reviewed changes. Handle unrelated histories explicitly. Record both source links, SHA-256 values, byte counts, revision, tag, commit and tree ID in Control and the release index, tied to the matching runtime receipt. Keep final hashes and the release commit in the external receipt.  
Handoff  
Write reproducible evidence alongside the result. Identify the input revision or hash, environment, action, expected and observed result, and direct artifact link. Distinguish passed, failed, blocked and untested checks. If another slot needs your result, give it the exact artifact URL and version. On retry, reopen the assigned folder and resume from verified outputs.  
End of shared execution context v6

# Release and package context for Iteration 0009

Reconcile the published GUI3 Latest Standard r5 working distribution and the matching repository. This iteration audits one release edition. The coordinator selected the pre-existing 13 working packages, including @gui3/containers@0.1.0-alpha.5 for standalone use. Shared Charts, Tree, Table and Forms use Containers alpha.3. N12 Patterns remains held. The five formal pins are Standards 0.4.1, Tokens 0.4.0, Lint 0.1.0, UX Core 0.1.0 and Charts 0.1.0.  
The standalone Container Atlas has seven routes. A vertical Code-OSS-style rail selects the activity. The horizontal row switches children in the active sidebar. Returning to a group restores its last valid selection. A native Code-OSS host owns its primary rail. The 0.8.1 UI Container design catalog is a separate design reference.  
Released Git tag release/repo-2026-12-01-r5  
Commit 6db2fa4720dd21761ae8a3631e52c732efa4282a  
Tree a388390d65d9bb4f3720c91554321b701d8497e8 with 2,113 tracked paths  
Live current release folder • [https\://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM](../../../../latest-standard/releases)  
Approved package selection and expected release entries • [https\://drive.google.com/file/d/1--Eu7ZOwRtuOcVw6CrE6JQZpNNl14dJH/view?usp=drivesdk](../GUI3-r5-selection.json)  
Dated Drive inventory • [https\://drive.google.com/file/d/1oEk7B2nsKkKAAqgHrAKA2s64HjC-jlTG/view?usp=drivesdk](../GUI3-r5-drive-inventory.json)  
Coordinator’s publication readback • [https\://drive.google.com/file/d/1DwVo1VZhbTfkiLNvwT95gJBVeO0TM5Rq/view?usp=drivesdk](../GUI3-0009-publication-readback.json)  
Coordinator’s offline browser replay • [https\://drive.google.com/file/d/1OATm7KDZ7X8ogTDd6NNE1nW-yR73cStx/view?usp=drivesdk](../GUI3-0009-browser-replay.json)  
Release index • [https\://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit](../../../../latest-standard/00.-gui3-latest-standard-release-index.md)  
Package distribution register • [https\://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit\#gid=480263902](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
Package demo register • [https\://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit\#gid=378419051](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
Technical release receipt • [https\://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit\#gid=459030689\&range=A126:B148](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
N07 layout, interaction and host contract • [https\://docs.google.com/document/d/1pPXaEMScwWCQZL\_5WI3IgtV4mzSo10JP3aqnBsIEYo0/edit](../../../../dev/gui3-containers/0.1.0-alpha.5/n07-two-level-activity-bar-layout-interaction-and-host-contract.md)  
Package approval and scope rules • [https\://docs.google.com/document/d/1jKLv0QPhTd98tOTSSzNrgkThKq\_Q4AyAVITzSflqTwo/edit](../../../../latest-standard/gui3-plans-specs/05.-gui3-package-approval-quality-plan-working-builds-evidence-and-package-decisions.md)  
Small downloadable Container Atlas • [https\://drive.google.com/file/d/1ffl4xGcirfHiM\_VT92jx1BW-hu0cKErB/view](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/00.-Container-Atlas---Download-for-review.zip)  
Versioned N07 consumer files • [https\://drive.google.com/drive/folders/1v5g\_3gJim6n4Gx\_1g\_p5M2T66ueKiWWo](../../../../latest-standard/gui3-containers/0.1.0-alpha.5)  
Named assignments, dependencies and closure criteria • [https\://docs.google.com/document/d/1nISmaucNMYp8UV3O-MYM\_Fi2c3h\_0rege8aiDtsmU1M/edit](../../gui3-execution-plan-iteration-0009-final-release-publish-and-independently-verify-r5.md)  
Iteration workspace • [https\://drive.google.com/drive/folders/1Ho7X3XQJohsaRbj\_psPp3WMybNn1vsm-](..)

# The four final release downloads

GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip · 93,302,884 bytes  
SHA-256 72359fb765457c19493fa38a268a6df01273bda0d39bcc8f24e83d897274ea39  
[https\://drive.google.com/file/d/1hLHr2B9NfN-hxf\_i\_Idy\_Cn2TouemEJG/view?usp=drivesdk](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip)  
GUI3-UIUX-Conventions-Repository-2026-12-01-r5.zip · 7,976,065 bytes  
SHA-256 11fabd5405cc5c7a0132e56be96ac65192934007e1d2f3a442ba110776190c57  
[https\://drive.google.com/file/d/1NV3xLhzwAxmqHtVnmqwqviMVpLcRWZFj/view?usp=drivesdk](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.zip)  
GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle · 22,312,256 bytes  
SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32  
[https\://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY\_buLT/view?usp=drivesdk](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle)  
GUI3-Latest-Standard-2026-12-01-r5.sha256 · 358 bytes  
SHA-256 b96ee0a8103e9c0e23028feccd541a0b08cdddbcdfbe7a21feb57b59998a7c0a  
[https\://drive.google.com/file/d/1g5fs9YLHHhPR5xUdg-7LJK5AzHqQiyxk/view?usp=drivesdk](../../../../latest-standard/releases/GUI3-Latest-Standard-2026-12-01-r5.sha256)  
The r5 verifier independently checks the release allowlist and the Drive observation. Run it against downloaded files. Use a clean working directory and record any missing tool, fixture or platform. Record runtime and browser versions, observed outcomes, exact input hashes, trace or output, and the scope of any hold. Report cache-read telemetry if the model runtime exposes it, otherwise write “unmeasured”.

# Executor 03 · Claude Opus 5.5

Decide whether the published GUI3 r5 working release can be accepted within its documented scope. The coordinator has completed the archive commands described above. Your assignment is an independent review of the resulting evidence. You can complete it with one plain-text attachment. The packet includes both original Carbon reports and the follow-up results.  
Open GUI3-Opus-r5-Review.txt • [https\://drive.google.com/file/d/1DGK6O7Vf\_HkY\_KSRnClWcawubNYIvdx8/view?usp=drivesdk](../GUI3-Opus-r5-Review.txt)  
If the Drive link is unavailable, read the same text file attached to the chat. The release archives, a terminal, Git and browser installation are optional for this evidence review.  
Both predecessor reports are available. Gemini Carbon A filed a scoped HOLD covering the 10 MB transfer ceiling, missing Firefox and six broken secondary links after plain extraction. Gemini Carbon B filed a scoped HOLD covering its transfer ceiling. It verified the source ZIP’s tree and both rebuilt HTML pages.  
Carbon A’s original verdict • [https\://docs.google.com/document/d/1e9\_nnMNG\_2UOGtmn6qVnaZspQGTEdAaLeKlGcv5Rmf0/edit](../executor-01/gui3-0009-01-runtime-atlas-verdict.md.md)  
Carbon B’s original verdict • [https\://drive.google.com/file/d/1nQN8WIrFquScxXcQ3t2hfRkgNlbliLfQ/view](../executor-02/GUI3-0009-02-source-verdict.md)  
Compare IDs, SHA-256 values, tag, tree and tested scope. For each conclusion distinguish direct Carbon observations, coordinator replays and anything still open. Use the embedded full verifier JSON and the Git, Firefox and source-toolchain results. Its eleven passing checks do not cover the six secondary links.  
Read the companion-link reproduction separately. On a plain runtime extraction all six targets returned 404\. After extracting each companion ZIP beside its HTML entry point all six returned 200 with the original bytes. The release index and Demo Atlases register document both extraction steps. Decide whether that workflow meets the r5 scope. For a one-step requirement, retain the relevant HOLD and identify N14 Atlas Framework or N10 Table design reference as owner. Native Windows Code-OSS, manual screen-reader use and human visual acceptance have separate owners.  
Return ACCEPTED or HOLD for the exact r5 edition. Include five short dispositions covering runtime/Git identity, Firefox, the source toolchain, F-LINK-01a and F-LINK-01b. Give the source, evidence owner, remaining issue and next owner for each. If a required independent measurement or a necessary artifact is still missing, name it and the precise retest. Preserve both original Carbon decisions.  
Write GUI3-0009-03-final-release-verdict.md. With Drive write access, file it in the folder below and add its link to the plan and receipt. With chat-only access, return the complete Markdown verdict for filing. Attribute any new verifier JSON only to the execution that produced it.  
Your verdict folder • [https\://drive.google.com/drive/folders/1qC9QmVoy6jpZ3h\_ydla4Y90Fv5BK76dN](.)  
Iteration plan • [https\://docs.google.com/document/d/1nISmaucNMYp8UV3O-MYM\_Fi2c3h\_0rege8aiDtsmU1M/edit](../../gui3-execution-plan-iteration-0009-final-release-publish-and-independently-verify-r5.md)  
Release receipt • [https\://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit\#gid=459030689\&range=A146:B148](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)
