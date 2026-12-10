# Worked example \| N10 Table, N11 Charts and the decision Atlas

Illustrative planning reference. All assignments, conditions and publication steps below are examples only.  
The acceptance condition is a real N11 chart route that works from the shared offline Atlas and the existing live decision page, with matching links in the Dev index. The host example must demonstrate N10 → chart detail → original keyboard focus when the delivered N11 API supports composition.

## Baseline and entry condition

Example starting state: Dev contains N10 0.1.0-alpha.2 and the N11 node graph describes planned functionality. In this scenario, delivery of an N11 archive, offline demo and registry would satisfy the illustrated entry condition.  
Use the release index to refresh pins at dispatch. The planning baseline is @gui3/standards 0.4.1, @gui3/tokens 0.4.0 and UX Core / lint 0.1.0. Record observed identities separately from these planning pins. Carry forward M6-Table open and the N11 gate status actually documented on delivery.

N10 Table and N11 Charts • shared package context  
N10 serves tabular data such as registers. N11 supplies chart views. Each engine ships its own version, packed library, federated registry, benchmark evidence and offline demo. The engine graph specifies no runtime edge between the two. A host may compose the engines through N10’s chartDetail slot when the delivered N11 API supports the intended view. Keep N10’s published package and standalone consumer tests independently runnable.  
Engine specification and M6-Table / M6-Charts contracts • [https\://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit](../../../latest-standard/gui3-plans-specs/02.-gui3-independent-data-engines-delivery-specs-n10n11.md)  
N10 node.graph.json • [https\://drive.google.com/file/d/1Nm87FRa8SbLxKzLH\_y3dbHtHXWm\_83oS/view](../../../latest-standard/gui3-plans-specs/gui3-table/node.graph.json)  
N11 node.graph.json • [https\://drive.google.com/file/d/1lcC3H9-X20AarHUZiNAP9\_PaZcFduTZC/view](../../../latest-standard/gui3-plans-specs/gui3-charts/node.graph.json)  
N10 alpha.2 packed archive • [https\://drive.google.com/file/d/1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl/view](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz)  
N10 developer kit and documented host contract • [https\://drive.google.com/file/d/1YnlFGXWQJYWcQRJohO6\_0wG2Ld\_RGXpF/view](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N10-Table-0.1.0-alpha.2-Developer-Kit.zip)  
N10 alpha.2 verification record • [https\://drive.google.com/file/d/1OIQfFQQ-HrGmy7eCaDpVDJ0h3uyCgD2s/view](../../../dev/gui3-table/0.1.0-alpha.2/N10-Table-Verification-0.1.0-alpha.2.html)  
Use the Dev index to resolve deliveries, and the source and offline Atlas files to trace existing routes. Read the live index before editing because an entry may have advanced since planning.

## Dispatch and write ownership

In an actual iteration, the planner owns the root-level plan and checks the four-slot roster across iterations before dispatching. Slot 01 identifies the exact inputs. Slot 02 tests those inputs offline. Slot 03 can inspect the contracts after slot 01 and finalizes its review after slot 02\. Slot 04 is the sole writer to the shared Atlas, Site and Dev index. Retry in the same folder and verify published revisions before resuming a partial publication.  
Worked example folder • [https\://drive.google.com/drive/folders/18nnzuQDgIc6l2zMH79Sc6INORPYRpFUu](.)

Executor 01 • Gemini Carbon A — Verify the N11 Package and Registry  
Identify the Gemini Carbon delivery in Dev. Capture the package, standalone demo and charts.registry.json URLs. Open the archive, verify package.json name @gui3/charts and version, check public exports and compare registry IDs and paths against shipped files. Calculate SHA-256 and install the exact tarball in a clean consumer. Record the import used and the result. Reconcile any manifest or registry mismatch before declaring readiness.  
Output: N11 package identity and registry verification, with the three artifact links, hashes and a reproducible consumer check. Hand the evidence to Gemini Carbon B, Opus and GPT Sol.  
Sample prompt • [https\://docs.google.com/document/d/1t2-qv\_12Fot6FISa-s2KvkFfMMNZXlKdFiygR3xfmuI/edit](executor-01/sample-prompt-gemini-carbon-a-verify-the-n11-package-and-registry.md)  
Example output folder • [https\://drive.google.com/drive/folders/1EPQNQRh1opQgAv3j\_sKEdpKQu-0oHBGs](executor-01)

Executor 02 • Gemini Carbon B — Exercise the Offline Demo and Keyboard Route  
Use the exact delivered demo and archive identified by slot 01\. Open the documented offline entry with external networking blocked. Exercise a registry-backed chart and inspect its accessible name, keyboard interaction, tooltip or detail dismissal and resulting focus. Capture the entry URL or local path, browser, event sequence, console and network errors, expected result and observed result. Mark unsupported interactions individually. Hand an offline demo report to Opus and GPT Sol.  
Sample prompt • [https\://docs.google.com/document/d/1cYnXJUF1dNurj455qW2H796d6Zen08chezWBrzA8TS8/edit](executor-02/sample-prompt-gemini-carbon-b-exercise-the-offline-demo-and-keyboard-route.md)  
Example output folder • [https\://drive.google.com/drive/folders/1\_8hCONuVzexnhbX4TCfkMaXPd\_gJJ0g0](executor-02)

Executor 03 • Opus 5.5 — Review Engine Independence and Gate Evidence  
Review the delivered N11 public API against the engine spec, both node graphs and N10’s actual chartDetail extension point. Determine whether the chart can mount in a host through exported APIs. Record the supported invocation or the precise contract mismatch. Check that the standalone manifests, registries and tests remain independent. Review the two Gemini evidence records before signing off the integration scope. Preserve the recorded M6-Table and M6-Charts dispositions. Hand the compatibility decision and evidence URLs to GPT Sol.  
Sample prompt • [https\://docs.google.com/document/d/1OJfG67rb0n\_ocpLf24Qrk02jZQnfbyzxAOhRQqtBG04/edit](executor-03/sample-prompt-opus-5.5-review-engine-independence-and-gate-evidence.md)  
Example output folder • [https\://drive.google.com/drive/folders/1aPlFJ8XCVlquAVWQX9RASywd6nhCV0E9](executor-03)

Executor 04 • GPT Sol 6.2 — Integrate and Publish the Verified Atlas Route  
After slots 01–03 have supplied evidence, inspect the current shared Atlas source, offline copy, existing Site and Dev index. If actual N11 routes already exist, verify them in place. Otherwise stage one route using the delivered registry ID, label and real entry point. Exercise chartDetail in a separate host consumer only where Opus confirmed API support. Preserve existing routes and access settings.  
Use the offline Atlas with networking blocked. Test the new route, an existing route, and the keyboard round trip from the originating control through dismissal to focus return. Verify the standalone N10 suite with N11 absent. If host composition is unsupported, document the reason and test standalone routing. Publish the verified integration under the existing release/versioning conventions. Update the shared decision Atlas, the current Codex Site and Dev index. Read back all destinations and give the planner direct links and evidence. A failed check leaves the integration staged.  
Offline decision Atlas • [https\://drive.google.com/file/d/1EOhmMtGlMOLJqSU14UEqoMcmGrCZcM1t/view](../../../dev/GUI3-Dev-Package-Decision-Atlas-2026-11-29.html)  
Decision Atlas source • [https\://drive.google.com/file/d/1vIwdWbBD6fV5lr-vbbj9goLQZDkhtcPE/view](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Dev-Package-Decision-Atlas-Source-2026-11-29.zip)  
Live decision page • [https\://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html\#decisions](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decisions)  
Shared Dev index • [https\://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit](../../../dev/00.-gui3-dev-package-and-atlas-index.md)  
Sample prompt • [https\://docs.google.com/document/d/1-\_gHK\_T--Kl9J7DPfARObvqHyXQ9lXT8COFEusGaF5E/edit](executor-04/sample-prompt-gpt-sol-6.2-integrate-and-publish-the-verified-atlas-route.md)  
Example output folder • [https\://drive.google.com/drive/folders/1niyTyPdKCvCXkv4m3Eca3UJ\_ji643Nh1](executor-04)

## Planner closeout

Follow each published link from the Dev index and each Atlas surface. Match the displayed package version and registry route to the verified delivery. Review the offline test log and keyboard focus observation, then record actual URLs, hashes, check results, remaining open gates and the host example outcome.

## Shared GUI3 conventions and source files

The following block is copied unchanged into every dispatch prompt. The common package context follows it before the variable assignment. Preserve the blocks when retrying a slot. The planner prompt describes how to measure warm-call cache reuse on endpoints that expose it.

## GUI3 shared execution context v1

Build compact engineering tools for the GUI3 Code-OSS workbench. A user should be able to inspect data, act from the keyboard, change focus or window, and return to the exact item they were reviewing. Apply the contract for the package named in your assignment. The planner owns scope and shared decisions. Each executor owns one bounded result and writes working files and evidence into the Drive folder in its assignment.

## Authority and source files

Resolve standards and release pins from the Latest Standard release index. Resolve package scope, dependency edges and gates from the master delivery index and the package’s node.graph.json. Use Dev for the actual candidate, package archive and dated evidence. A graph or proposal establishes planned scope. Candidate identity comes from the delivered archive and its manifest. Record the file ID, package name, version and checksum used for any test that will support a publication decision.  
Latest Standard release index • [https\://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit](../../../latest-standard/00.-gui3-latest-standard-release-index.md)  
Master delivery index and foundation specs • [https\://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy\_UHgTQbOfjpDrWNN0w/edit](../../../latest-standard/gui3-plans-specs/00.-gui3-master-small-repo-delivery-index-foundation-specs-n00-n02-n04.md)  
Dev package and Atlas index • [https\://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit](../../../dev/00.-gui3-dev-package-and-atlas-index.md)  
Use design references to understand an interaction, then implement it with GUI3 geometry, tokens and focus rules. Refer to a particular catalog entry when it explains a design choice.  
UI/UX reference catalog • [https\://docs.google.com/document/d/18sCXFEhfdviPyPFlL\_eRiiIkV3xZF9f1dOPz\_JKSV8E/edit](../../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md)

## Workbench conventions

Use the released geometry contract for toolbar, sidebar, list and editor surfaces. Keep rows compact, align actions consistently, and test narrow layouts with real labels. In the host, resolve the relevant \--vscode-\* variables. In standalone previews, use the released semantic token fallbacks. Check GitHub Light Default, One Dark Pro, HC Light and HC Dark where the assignment changes presentation. Test real keyboard entry, movement, activation and Escape. On dismissal, restore focus to the invoking control in the correct window. Keep a valid numeric ID of zero intact. Record the trigger, actual focused element and window when reporting a focus defect.  
Geometry contract • [https\://drive.google.com/file/d/14oxtaP9GeAmGQ46I54uAhoBhUbtu6W98/view](../../../latest-standard/gui3-standards/workbench.json)  
Token registry • [https\://drive.google.com/file/d/19JSSqSCK9OoG0gaZNEpMnGNPjo7nZmiF/view](../../../latest-standard/gui3-tokens/tokens.registry.json)  
Desktop review checklist • [https\://drive.google.com/file/d/1Gn4nSiqJ5Ztd4W4CAQu78EYwkdNujwvw/view](../../../latest-standard/gui3-standards/GUI3-Desktop-Review-Checklist.md)  
Workbench development workflow • [https\://drive.google.com/file/d/1VuooWjL5n4sjqV9UKW8jQnjZnzXNzoOs/view](../gui3-apply-workbench-development-conventions/SKILL.md)

## Candidate and release conventions

Use the installed public entry points of the exact packed candidate. Resolve peers against the release pins and record dependency versions. Exercise the normal consumer path in a clean workspace. For a standalone demo, open the distributed entry point with external network access blocked and record failed requests, console errors, actions and visible results. Preserve existing routes, prior candidate archives, sharing settings and independent gate decisions. Publish only to destinations named in the assignment. A successful scenario supplies evidence for its own scope. Carry forward open gates and untested cases explicitly.  
Versioned candidate verification workflow • [https\://drive.google.com/file/d/1EuxbESFq1s\_-jeT1qumz1-xSxGi2FkFj/view](../gui3-build-and-verify-versioned-dev-candidates/SKILL.md)  
Release pin and promotion workflow • [https\://drive.google.com/file/d/1EDfadUZK2\_JfcYtqAIwWwT1wDWt8TXJG/view](../gui3-maintain-latest-standard-and-release-pins/SKILL.md)

## Handoff

Write reproducible evidence alongside the result. Identify the input revision or hash, environment, action, expected and observed result, and direct artifact link. Distinguish passed, failed, blocked and untested checks. If another slot needs your result, give it the exact artifact URL and version. On retry, reopen the assigned folder and resume from verified outputs.  
End of shared execution context v1

Planning workspace • [https\://drive.google.com/drive/folders/1BdvtAZUVinYfcwfTrWFZ-sQI4BWwNCgG](../..)  
Planning and prompts • [https\://drive.google.com/drive/folders/1\_NZQcQha7mtdFS\_4jXVDwuokldTyXdZT](..)  
Planner instructions • [https\://docs.google.com/document/d/1qJe9GIN\_rb1XLStU6gDDRWTy9y8sC4856641SQ-c39k/edit](../00.-gui3-planner-prompt-build-a-source-linked-execution-plan-and-assign-up-to-four-ex.md)  
Iterations root • [https\://drive.google.com/drive/folders/1bobiyPLX3F7b463e0b8hxltrBCM5hYi9](../../iterations)  
Dev releases and candidates • [https\://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk\_OlccWq](../../../dev)  
Latest Standard • [https\://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC\_NrBhMBsBHNbK](../../../latest-standard)  
Reference workspace • [https\://drive.google.com/drive/folders/1VFfsKag7QQQ0RI4eru8j1Ku-RpJhQqJr](../../../ideas)
