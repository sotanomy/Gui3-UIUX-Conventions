// The full releases come from the packaged files. A selected subset still uses the atlas subset builder.
const buildGui3SubsetVsCode = buildVsCodeContribJson;
const buildGui3SubsetIconify = buildIconifyFullJson;
buildCssDownload = () => GUI3_RESOURCES.fontCss;
buildTsxDownload = () => GUI3_RESOURCES.tsx;
buildGui3IconTsxDownload = () => GUI3_RESOURCES.typedTsx;
buildDtcgTokensJson = () => GUI3_RESOURCES.dtcg;
buildSpdxSbomJson = () => GUI3_RESOURCES.sbom;
buildVsCodeContribJson = subset => subset ? buildGui3SubsetVsCode(subset) : GUI3_RESOURCES.vsCode;
buildIconifyFullJson = subset => subset ? buildGui3SubsetIconify(subset) : GUI3_RESOURCES.iconify;

if (!document.getElementById("gui3-icon-css")) {
  const bridge = document.createElement("style");
  bridge.id = "gui3-icon-css";
  bridge.textContent = GUI3_RESOURCES.slots;
  document.head.append(bridge);
}
const gui3DownloadAnchor = document.getElementById("menuDlGui3Tsx");
document.querySelector("#menuDlCss").lastChild.textContent = " Download font CSS and glyph selectors";
for (const [id, label, filename, mime, source] of [
  ["menuDlTokenCss", "Download N03 workbench tokens", "tokens.css", "text/css", () => document.getElementById("gui3-token-css").textContent],
  ["menuDlSlotCss", "Download icon slot bridge", "icon.css", "text/css", () => GUI3_RESOURCES.slots],
  ["menuDlIconIds", "Download typed icon IDs", "icon-ids.ts", "text/plain", () => GUI3_RESOURCES.ids],
]) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  const icon = document.createElement("i");
  icon.className = "codicon codicon-file-code";
  icon.setAttribute("aria-hidden", "true");
  button.append(icon, " " + label);
  button.addEventListener("click", () => {
    closeActions();
    downloadBlob(new Blob([source()], { type: mime }), filename);
  });
  gui3DownloadAnchor.before(button);
}

function renderGui3Placement() {
  const body = document.getElementById("inspectorBody");
  const anchor = body.querySelector(".inspector-element-id");
  const glyph = state.inspectedGlyph;
  const previous = body.querySelector("#gui3Placement");
  if (!anchor || !glyph) {
    previous?.remove();
    return;
  }
  if (previous?.dataset.slug === glyph.n) {
    updateGui3PlacementSizes(previous);
    return;
  }
  const region = document.createElement("section");
  region.id = "gui3Placement";
  region.dataset.slug = glyph.n;
  region.setAttribute("aria-labelledby", "gui3PlacementHeading");
  const heading = document.createElement("h3");
  heading.id = "gui3PlacementHeading";
  heading.textContent = "Workbench placement";
  const roles = document.createElement("dl");
  for (const [slot, title, variable] of [
    ["standard", "Tree / tab", "--gui3-icon-size"],
    ["compact", "Close / chevron", "--gui3-icon-compact-size"],
    ["status", "Status", "--gui3-icon-status-size"],
    ["activity", "Activity Bar", "--gui3-activity-icon-size"],
  ]) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const art = document.createElement("span");
    art.className = "gui3-placement-art";
    const icon = document.createElement("i");
    icon.className = "gui3-icon codicon codicon-" + glyph.n;
    icon.dataset.gui3IconSlot = slot;
    icon.setAttribute("aria-hidden", "true");
    art.append(icon);
    term.append(art, title);
    const value = document.createElement("dd");
    value.dataset.token = variable;
    value.textContent = variable;
    row.append(term, value);
    roles.append(row);
  }
  const note = document.createElement("p");
  note.textContent = "Each glyph inherits currentColor. Its control owns the hit target.";
  region.append(heading, roles, note);
  previous?.remove();
  anchor.after(region);
  updateGui3PlacementSizes(region);
}

function updateGui3PlacementSizes(region) {
  const rows = Array.from(region.querySelectorAll("dl > div"));
  const sizes = rows.map(row => getComputedStyle(row.querySelector("i")).fontSize);
  rows.forEach((row, index) => {
    const detail = row.querySelector("dd");
    detail.textContent = sizes[index] + " · " + detail.dataset.token;
  });
}
