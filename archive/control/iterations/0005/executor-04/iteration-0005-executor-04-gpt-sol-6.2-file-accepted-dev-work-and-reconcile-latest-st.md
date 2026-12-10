GUI3 shared execution context v1  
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
Versioned candidate verification workflow • [https\://drive.google.com/file/d/1EuxbESFq1s\_-jeT1qumz1-xSxGi2FkFj/view](../../../skills/gui3-build-and-verify-versioned-dev-candidates/SKILL.md)  
Release pin and promotion workflow • [https\://drive.google.com/file/d/1EDfadUZK2\_JfcYtqAIwWwT1wDWt8TXJG/view](../../../skills/gui3-maintain-latest-standard-and-release-pins/SKILL.md)

Handoff  
Write reproducible evidence alongside the result. Identify the input revision or hash, environment, action, expected and observed result, and direct artifact link. Distinguish passed, failed, blocked and untested checks. If another slot needs your result, give it the exact artifact URL and version. On retry, reopen the assigned folder and resume from verified outputs.  
End of shared execution context v1

GUI3 package context — N12 Patterns and N11 Charts  
N12 MasterDetail composes public N07 Containers, N08 Tree, N09 Forms, N10 Table and N11 Charts APIs. PAT-REQ-001 through PAT-REQ-004 and the N12 node govern composition, selection and state continuity, error boundaries where applicable, and copy-code readiness. This iteration targets one recipe, not all eight M7 recipes.  
Patterns and QA specification • [https\://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa\_yu3vKW95zBo2e-Ww/edit](../../../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md)  
N12 node • [https\://drive.google.com/file/d/1mdVfwP7Lbm4nnbukIAwJcFfSIPfmIMvm/view](../../../../latest-standard/gui3-plans-specs/gui3-patterns/node.graph.json)  
N11 Charts remains independently deliverable. An offline bridge is a distinct dependency, not a Charts release. Compose through N10’s host-supplied chartDetail slot. Standalone Table installs and runs without Charts. Keep SVG, Canvas and upstream Apache ECharts results separate.  
Engine specification • [https\://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit](../../../../latest-standard/gui3-plans-specs/02.-gui3-independent-data-engines-delivery-specs-n10n11.md)  
N11 node • [https\://drive.google.com/file/d/1lcC3H9-X20AarHUZiNAP9\_PaZcFduTZC/view](../../../../latest-standard/gui3-plans-specs/gui3-charts/node.graph.json)  
Released baseline: standards 0.4.1, tokens 0.4.0, lint 0.1.0, UX Core 0.1.0 and Charts 0.1.0. Dev inputs: Primitives 0.1.0-alpha.2, Containers 0.1.0-alpha.3, Tree and Forms 0.1.0-alpha.1, Table 0.1.0-alpha.2, and QA 0.1.0-alpha.1. Pin exact archives from the applicable lock. Preserve M6-Table, M6-Charts and M7 as separate open gates. The accepted offline r1 Atlas and live v11 are different destinations. No Site deployment, sharing change or release promotion is part of this assignment.  
Charts 0.1.0 archive • [https\://drive.google.com/file/d/1fMefAlWIAe71\_C4e3B3Mjoa\_mpkSZwMC/view](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz)  
Table alpha.2 archive • [https\://drive.google.com/file/d/1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl/view](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz)

Executor 04 — GPT Sol 6.2 — File accepted Dev work and reconcile Latest Standard  
WAITING for the applicable 03 disposition on new work. You are the sole shared Dev/Latest index writer for 0005 after dispatch. The 30 November [13:24 ICT verification record](../../0004/executor-04/gui3-iteration-0004-executor-04-verification-record.md) verifies the filed bridge 5.6.1 SVG fixture and host. Cite that completed baseline in the destination readback.  
Iteration plan • [https\://docs.google.com/document/d/1oAv-nqPCQryq6qWyMlObALeZB34sJluZZPK8nQLCIEo/edit](../../gui3-execution-plan-iteration-0005-n12-masterdetail-and-n11-charts-repair-the-recipe.md)  
Iteration workspace • [https\://drive.google.com/drive/folders/1wsrmFuormK2VUm2HsdqxAub-mI\_ukd0G](..)  
Write your files here • [https\://drive.google.com/drive/folders/1DnC4F9GsFAVDp\_DNOFdK1n7rhARyat6b](.)  
Prior 0004 assignment • [https\://docs.google.com/document/d/10Dc2\_GS8qXnZEEyE-ue2ebxMXA9TVLzIgYRCViaLiG4/edit](../../0004/executor-04/iteration-0004-executor-04-gpt-sol-6.2-file-independently-accepted-dev-candidates.md)  
Prior verification record • [https\://docs.google.com/document/d/1CGiyrLdzwpe4WCZzVLnmXfW4LBUauf28OZmLzcKaux4/edit](../../0004/executor-04/gui3-iteration-0004-executor-04-verification-record.md)  
QA folder • [https\://drive.google.com/drive/folders/15fFU2agAgJKIV5oQOBP5Pu7ySysQ8vAy](../executor-03)  
Dev filing root • [https\://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk\_OlccWq](../../../../dev)  
Dev index • [https\://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit](../../../../dev/00.-gui3-dev-package-and-atlas-index.md)  
Latest Standard root • [https\://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC\_NrBhMBsBHNbK](../../../../latest-standard)  
Latest release index • [https\://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit](../../../../latest-standard/00.-gui3-latest-standard-release-index.md)  
Canonical engine specification • [https\://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit](../../../../latest-standard/gui3-plans-specs/02.-gui3-independent-data-engines-delivery-specs-n10n11.md)  
Current offline Atlas r1 • [https\://drive.google.com/file/d/1bY6F01aM3-qqIa29X5AjOVSiy3\_1U5bq/view](../../../../dev/shared-decision-atlas-iteration-0002-r1-accepted-offline/GUI3-Atlas-Iteration-0002-r1-Offline.html)  
Matching r1 source • [https\://drive.google.com/file/d/1OvQvUcDJ4dEOumzZgmpAl0nHU36GRmf6/view](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Iteration-0002-r1-Source.zip)  
Current production Site v11 • [https\://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html\#decisions](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decisions)

1\. For each new exact ACCEPT, file the immutable archive, source/kit, locks, demo, registry if applicable, verification and decision under the manifest-named lowercase Dev package/version path. Reopen all copies, compare byte counts and SHA-256, and link the exact files in Dev. Reopen the distributed demo in the isolated browser for post-filing smoke. Record scope and actual results. For HOLD, do not file the held bytes as accepted. Carry the blocker and owner forward.  
2\. Use the verified 0004 smoke for matching 5.6.1 fixture and host bytes. Link the dated record where a current index needs clarification. Exercise and record post-filing smoke for any new accepted bytes. If clarification of N11 evidence is needed, align the current engine specification without rewriting historical r1 or the F-1c record. Keep Charts 0.1.0, the offline r1 HTML/source pair, Site v11, prior routes, access and all milestone decisions unchanged. No Site deployment or release promotion. An accepted MasterDetail slice remains Dev-only with M7 open.  
3\. Guard index writes against the current revision. Write destination-readback.md with before/after revisions, exact file IDs, checksums, accepted or held scope, environment, observed links and unchanged routes/access. Reconcile with the planner after both lanes have a decision or a precise disposition.

Report input IDs, Drive revisions or source commits and SHA-256, commands, fixture, browser build, expected and observed behavior, console/page errors and external requests, open gates, and the next owner/action. Distinguish passed, failed, blocked and untested. Use the same folder on retry. Cache-read usage is unmeasured if provider telemetry is unavailable.
