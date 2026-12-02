

#  

GUI3 · N13 QA Conformance Atlas

### **Snapshot scope, 28 November 2026**

The displayed counts and visual drift belong to the recorded standalone fixture. Its published inputs were N06 alpha.2 and N07 alpha.2. The current Dev shell is N07 alpha.3. The later replay found a tablist error in this fixture and 2.2606% drift from its historical screenshot against the 0.1% limit. M4 and M5 remain open.  
[Original execution report](gui3-n13-qa-0.1.0-alpha.1-verification.md.md)  \|  [Current compatibility review](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N13-N07-alpha.3-compatibility-review.zip)  
@gui3/qa 0.1.0-alpha.1 Wave 2 · Gate M4  
Theme GitHub Light Default One Dark Pro High Contrast Light High Contrast Dark Density Compact (28/40px) Comfortable (32/44px) Touch (44/52px) Rail Regular (48px) Compact (36px) Tabs Regular (35px) Compact (22px) Host \--vscode-\* Override  
1\. Live Harness & ui.inspect 2\. 48-Profile Token Matrix 3\. Contrast & ARIA Audit 4\. Offline WOFF2 Visual Diffs 5\. Honest Scope Report (QA-REQ-004)  
48-Mode Token Matrix 960 / 960 4 themes × 3 densities × 2 rail × 2 tab  
WCAG 2.2 AA Contrast 256 / 256 Min 4.50:1 text · 3.03:1 indicator  
Zero-Shift & Ribbon 0.0 px 320×40px compact · 735/530px reflow  
WOFF2 Visual Drift 0.0000% Threshold \< 0.1000% (4 scenes)  
Smoke Suite Budget 4.12 s \< 30.0s CI gate · 0 external HTTP

## 

Interactive N05 \+ N06 \+ N07 Conformance Subject  
Toolbar width: 736px 735px 531px 530px 320px  
---

Width 320px: Short identity (\<=735px) · Glyph-only commands (\<=530px) Measured: 320×40px

Signals   Filter 2   Sort   Pin

  **Signal Inspector · M4/M5 Harness Subject**  
---

---

Signal Lane Delta  
---

SIG-00 · CLK\_CORE 1.25 ns SIG-01 · RST\_SYNC 0.42 ns SIG-02 · AXI\_VALID 3.10 ns

**Inspected: SIG-00 · CLK\_CORE** gui3InputFocus: false  
Use ArrowLeft/ArrowRight/Home/End on the sash or drag it; selection and pinned subject persist without remounting.  
Verify 0px Popover Shift Test Auxiliary Window

## 

ICommandService Bridge · ui.inspect & engine.execute  
Run ui.inspect Audit Live ARIA  
---

engine.execute: Cycle Density engine.execute: Focus Input (Firewall) engine.execute: Clamp Sash 170px

## 

Live Browser 48-Combination Token & Axis-Decoupling Verifier  
Re-probe All 48 Profiles 48 / 48 PASS (960 assertions)  
---

| Theme | Density | Reg / Reg | Comp Rail | Comp Tabs | Both Comp   |
| :---- | :---- | :---- | :---- | :---- | :---- |

### **Selected Profile Metrics (20 N01 Roles)**

| N01 / N03 Metric | Expected | Computed   |
| :---- | :---- | :---- |

## 

Open Wave M3 Contrast Policy Finding · PRM-REQ-004  
Tracked Explicitly (WCAG 1.4.3 Inactive Exempt)  
---

N03 0.4.0 \--gui3-disabled-fg against standalone \--gui3-editor-bg measures **2.17:1** in GitHub Light Default (\#b0b0b0 / \#ffffff) and **3.35:1** in One Dark Pro (\#7a7c80 / \#282c34), while High Contrast Light (**4.54:1**) and High Contrast Dark (**8.53:1**) exceed 4.5:1. WCAG 2.2 AA exempts disabled controls; N13 surfaces this policy gap transparently until N01/N03 and Wave M3 owners reconcile the token or all-states rule.

## 

N03 Semantic Contrast Pairs (46 Text ≥ 4.5:1 · 18 Indicator ≥ 3.0:1)  
All 64 Pairs (256 checks) Text Pairs (46 × 4\) Indicator Pairs (18 × 4\)  
---

| Kind | Foreground / Background | Usage | Min | Light+ | Dark+ | HC Light | HC Dark   |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |

## 

QA-REQ-003 · Deterministic Offline WOFF2 Visual Regression Baselines (960×540@1)  
Max Drift: 0.0000% (\< 0.1% Gate)  
---

Rendered in two independent offline HeadlessChrome/156.0.0.0 sessions using local N02 custom-icons.woff2 (6.5.0 artwork / 6.5.1 font integration) with prefers-reduced-motion: reduce and 0 external HTTP requests.

## 

QA-REQ-004 · Honest Scope Execution Delineation & Artifact Digests  
Copy JSON Report Copy Markdown Report Download JSON  
---

| Execution Realm | Executed | Engine / Mechanism | Status | Honest Scope Boundary   |
| :---- | :---- | :---- | :---- | :---- |

### **Verified Integrated Surfaces (N01 · N06 · N07 · Table Recipe)**

| Surface | Artifact | A11y Nodes | Toolbar | Popover Shift   |
| :---- | :---- | :---- | :---- | :---- |

### **Packed Tarball SHA-256 Inventory**

| Node | Package | Version | SHA-256 Digest   |
| :---- | :---- | :---- | :---- |

N13 (@gui3/qa 0.1.0-alpha.1) · Ready · Standalone M4 Harness PASS Offline WOFF2 · 0 External HTTP
