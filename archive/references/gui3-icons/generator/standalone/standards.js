// GUI3 Standards N01 0.4.1 and Tokens N03 0.4.0. Resolve lengths on the live workbench root.
const N01_ATLAS_PLACEMENTS = [
  ["activity","Activity Bar","activity-icon-size","activity-item-size","item"],
  ["tree","Tree row","icon-size","row-height","row"],
  ["tab","Editor tab","icon-size","tab-height","strip"],
  ["compact","Compact action","icon-compact-size","action-target-size","target"],
  ["toolbar","Toolbar control","icon-size","control-height","control"],
  ["table","Catalog row","icon-size","table-row-height","row"],
  ["status","Status bar","icon-status-size","status-bar-height","strip"]
];

function renderWorkbenchStandards(root) {
  const wrap = root.querySelector(".collection-guide");
  if (!wrap) return;
  const header = wrap.querySelector(".cg-header");
  header.replaceChildren();
  const title = document.createElement("h1");
  title.textContent = "Workbench standards";
  const release = document.createElement("p");
  release.textContent = "GUI3 Standards 0.4.1 · Tokens 0.4.0 · Code-OSS 1.140.0 classic vertical workbench";
  const reference = document.createElement("a");
  reference.href = "https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK";
  reference.target = "_blank"; reference.rel = "noopener";
  reference.textContent = "GUI3 standards source";
  header.append(title, release, reference);
  const section = document.createElement("section");
  section.className = "n01-standards";
  section.setAttribute("aria-label", "Workbench geometry and implementation");
  section.innerHTML = '<h2>Icon placements</h2><table><thead><tr><th scope="col">Location</th><th scope="col">Glyph</th><th scope="col">Target or region</th></tr></thead><tbody></tbody></table>';
  const table = section.querySelector("tbody");
  const values = getComputedStyle(document.body);
  const length = role => values.getPropertyValue("--gui3-" + role).trim() || "unavailable";
  for (const [,location,glyphRole,spaceRole,detail] of N01_ATLAS_PLACEMENTS) {
    const row = table.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row"; heading.textContent = location;
    row.append(heading);
    const ink = row.insertCell(); ink.textContent = length(glyphRole); ink.title = "--gui3-" + glyphRole;
    const box = row.insertCell(); box.textContent = length(spaceRole) + " " + detail; box.title = "--gui3-" + spaceRole;
  }
  const geometry = document.createElement("p");
  geometry.textContent = "The current rail is " + length("activity-bar-width") + " wide. The toolbar uses " + length("toolbar-height") + ". These are CSS pixels at 100% zoom. Open the Slots panel to see the selected glyph at working size.";
  section.append(geometry);
  const review = document.createElement("details");
  review.innerHTML = '<summary>Desktop review checklist</summary><ul><li><strong>Targets.</strong> Keep a small drawing inside the full row or command hit area. Check the surrounding space with a pointer and focus the same control with Tab.</li><li><strong>Density.</strong> Use 22 px compact tree rows and 32 px actionable catalog rows. Measure adjacent row boundaries at 100% zoom.</li><li><strong>Overlays.</strong> Open and close Filter or Sort without moving the table header. Escape must return focus to its trigger.</li><li><strong>Selection.</strong> Keep keyboard focus distinct from the selected and committed item. Review each in light, dark and high contrast.</li></ul>';
  section.append(review);
  const heading = document.createElement("h2");
  heading.textContent = "Implementation contracts";
  section.append(heading);
  header.after(section);
  // Keep the six existing export actions and their actual generated previews.
  const descriptions = {
    vscode: ["VS Code icon contributions","Register the font and its named icons. Apply the original license and distribution tier for each glyph."],
    rsx: ["Typed React and RSX components","Use a canonical IconId and a named slot. An explicit size override is available for comparative previews."],
    dtcg: ["Design Tokens Community Group","Read the atlas icon font family, grid, toolbar geometry and glyph codepoints."],
    iconify: ["IconifyJSON vectors","Use canonical SVG outlines through Iconify, UnoCSS or a direct SVG renderer."],
    spdx: ["SPDX software bill of materials","Inspect the release material and its license information alongside the per-glyph distribution catalog."],
    css: ["Webfont stylesheet","Load the font and use the canonical glyph class or one of its published aliases."]
  };
  for (const card of wrap.querySelectorAll(".std-contract-card")) {
    const key = card.querySelector("[data-std-inspect]")?.dataset.stdInspect;
    const content = descriptions[key];
    if (!content) continue;
    card.querySelector(".std-contract-head strong").textContent = content[0];
    card.querySelector(".mwg-badge")?.remove();
    card.querySelector("p").textContent = content[1];
  }
}

function renderWorkbenchSlotTest(body, glyph) {
  body.replaceChildren();
  if (!glyph) {body.textContent = "Select a glyph to inspect its placements.";return;}
  const tester = document.createElement("section");
  tester.className = "n01-slots";
  tester.setAttribute("aria-label", "Working-size previews for " + glyph.n);
  const caption = document.createElement("p");
  caption.textContent = glyph.n + " · " + glyph.h;
  const list = document.createElement("div");
  list.className = "n01-slot-list";
  const values = getComputedStyle(document.body);
  for (const [id,label,ink,region,detail] of N01_ATLAS_PLACEMENTS) {
    const item = document.createElement("div");
    item.className = "n01-slot"; item.dataset.slot = id;
    const info = document.createElement("div");
    const name = document.createElement("strong"); name.textContent = label;
    const dims = document.createElement("small");
    const inkPx = values.getPropertyValue("--gui3-" + ink).trim();
    const boxPx = values.getPropertyValue("--gui3-" + region).trim();
    dims.textContent = inkPx + " glyph · " + boxPx + " " + detail;
    dims.title = "--gui3-" + ink + " / --gui3-" + region;
    info.append(name, dims);
    const sample = document.createElement("div");
    sample.className = "n01-slot-surface";
    const box = document.createElement("span");
    box.className = "n01-slot-region";
    box.style.setProperty("--n01-box", "var(--gui3-" + region + ")");
    const icon = document.createElement("span");
    icon.className = "n01-slot-ink";
    icon.style.setProperty("--n01-ink", "var(--gui3-" + ink + ")");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = glyph.c;
    box.append(icon);
    if (["tree","tab","table","status"].includes(id)) {
      const slug = document.createElement("span"); slug.className = "n01-slot-slug"; slug.textContent = glyph.n;
      box.append(slug);
    }
    sample.append(box); item.append(info, sample); list.append(item);
  }
  tester.append(caption, list); body.append(tester);
}
