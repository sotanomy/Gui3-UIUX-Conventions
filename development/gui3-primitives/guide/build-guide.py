"""Build the offline N06 handbook from the package Markdown.

Run with Python 3.10+, lxml and Pandoc 3. Example:
    python guide/build-guide.py --package-root gui3-primitives
"""
import argparse
import json
import subprocess
from html import escape
from urllib.parse import quote
from pathlib import Path

from lxml import html


ROOT = Path(__file__).resolve().parent
CSS = """
:root {color-scheme:light dark;
  --page:var(--vscode-editor-background,#fff);--sidebar:var(--vscode-sideBar-background,#f6f8fa);
  --text:var(--vscode-editor-foreground,#1f2328);--muted:var(--vscode-descriptionForeground,#4c5968);
  --link:var(--vscode-textLink-foreground,#0550ae);--line:var(--vscode-panel-border,#c6d0d9);
  --soft:var(--vscode-textCodeBlock-background,#eff3f6);--focus:var(--vscode-focusBorder,#0969da);
  font:15px/1.55 Inter,"Segoe UI",Roboto,Arial,sans-serif;color:var(--text);background:var(--page)}
@media(prefers-color-scheme:dark){:root{
  --page:var(--vscode-editor-background,#282c34);--sidebar:var(--vscode-sideBar-background,#21252b);
  --text:var(--vscode-editor-foreground,#e0e4ea);--muted:var(--vscode-descriptionForeground,#bac1cc);
  --link:var(--vscode-textLink-foreground,#85beff);--line:var(--vscode-panel-border,#545f70);
  --soft:var(--vscode-textCodeBlock-background,#303642);--focus:var(--vscode-focusBorder,#85beff)}}
*{box-sizing:border-box}
body{margin:0}
[hidden]{display:none!important}
a{color:var(--link);text-underline-offset:.16em}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
a, input, select, button{touch-action:manipulation}
.top{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:.4rem 1.25rem;
  border-bottom:1px solid var(--line);padding:.7rem clamp(1rem,3vw,3rem);background:var(--sidebar)}
.brand{display:flex;gap:.6rem;align-items:baseline;color:var(--text);text-decoration:none}
.brand strong{font-size:1.06rem;letter-spacing:-.025em}
.brand span,.version, .nav-title, .field-label{color:var(--muted);font-size:.82rem}
.version,code,pre{font-family:"IBM Plex Mono",Consolas,"Liberation Mono",monospace}
.wrap{display:grid;grid-template-columns:minmax(200px,245px) minmax(0,1fr);max-width:1450px;margin:auto}
.sidenav{position:sticky;top:0;align-self:start;max-height:100vh;overflow:auto;padding:1.7rem 1rem 2rem 1.5rem}
.nav-title{font-weight:700;margin:.8rem 0 .2rem;line-height:1.35}
.sidenav nav>a,.mobile nav>a{display:block;padding:.29rem .5rem;color:var(--text);font-size:.87rem;
  text-decoration:none;line-height:1.35;border-inline-start:2px solid transparent}
.sidenav nav>a:hover,.mobile nav>a:hover{color:var(--link);background:var(--soft)}
.sidenav nav>a[aria-current]{color:var(--link);border-color:var(--link);background:var(--soft);font-weight:600}
main{min-width:0;max-width:100%;padding:2rem clamp(1.3rem,4vw,4rem) 5rem;border-inline-start:1px solid var(--line)}
h1,h2,h3{letter-spacing:-.027em;line-height:1.18}
h1,.chapter{font-size:clamp(1.85rem,3.1vw,3.0rem);margin:.25rem 0 1rem}
.chapter{margin-top:2.3rem}
h2{font-size:clamp(1.35rem,2.3vw,1.8rem);margin:2.1rem 0 .72rem}
h3{font-size:1.18rem;margin:1.5rem 0 .6rem}
p,ol{max-width:83ch;margin:.65rem 0}
ol{padding-inline-start:1.65rem}
li{padding-inline-start:.25rem;margin-bottom:.5rem}
section{scroll-margin-top:1rem}
.jump{display:flex;flex-wrap:wrap;gap:0 1.1rem;margin:0 0 1.7rem;padding-bottom:.65rem;border-bottom:1px solid var(--line)}
.jump a{display:inline-flex;align-items:center;min-height:2.2rem;font-weight:600;font-size:.9rem}
table{width:100%;border-collapse:collapse;text-align:start;table-layout:fixed;margin:.85rem 0 1.1rem;
  border-block:1px solid var(--line);font-size:.92rem;line-height:1.44}
table th,table td{vertical-align:top;text-align:start;border-bottom:1px solid var(--line);padding:.57rem .68rem;overflow-wrap:anywhere}
table thead th{font-size:.77rem;letter-spacing:.012em;background:var(--sidebar);font-weight:650;color:var(--muted)}
tbody th{font-weight:580}
table thead th:first-child{width:26%}
#choose-a-control thead th:first-child,.family thead th:first-child{width:19%}
#choose-a-control tbody th{font-family:"IBM Plex Mono",Consolas,monospace}
td code,p code,li code{font-size:.88em;overflow-wrap:anywhere;background:var(--soft);padding:.06em .22em;border-radius:3px}
pre{background:var(--soft);padding:1rem;border:1px solid var(--line);border-radius:4px;max-width:100%;overflow:auto;font-size:.85rem;line-height:1.55;tab-size:2}
pre code{font:inherit}
#n06-application-reference{border-top:2px solid var(--line);margin-top:3rem}
.filters{display:flex;flex-wrap:wrap;align-items:flex-end;gap:.6rem 1rem;padding:.85rem 0 .5rem}
.filters label{display:grid;gap:.25rem;min-width:0}
.filters input,.filters select,.filters button{font:inherit;font-size:.9rem;min-height:2.4rem;max-width:100%;
  border:1px solid var(--line);border-radius:3px;color:var(--text);background:var(--page);padding:.4rem .55rem}
.filters input{width:clamp(14rem,21vw,23rem)}
.filters button{cursor:pointer}
.result-count{color:var(--muted);font-size:.84rem}
.mobile,.cell-label{display:none}
.skip{position:fixed;inset:0 auto auto .4rem;background:var(--page);transform:translateY(-150%);z-index:2;padding:.4rem}
.skip:focus{transform:none}
summary{cursor:pointer}
#registry summary{font-weight:650}
@media(max-width:850px){
  .wrap{display:block}.sidenav{display:none}.mobile{display:block;border-bottom:1px solid var(--line);background:var(--sidebar)}
  .mobile summary,.mobile nav{padding:.6rem 1.1rem}.mobile nav a{padding:.45rem .55rem}
  main{border:0;padding:1.25rem clamp(1rem,3vw,1.75rem) 3rem}
}
@media(max-width:610px){
  .top{padding:.7rem 1rem}.brand{gap:.45rem}.brand span{font-size:.77rem}
  .jump{gap:0 .9rem}.jump a{font-size:.86rem;min-height:2.75rem}
  .filters{align-items:stretch}.filters label{flex:1 1 100%}.filters input,.filters select{width:100%;min-height:44px}.filters button{min-height:44px}
  table{display:block;table-layout:auto;border:0}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  tbody{display:block}tbody tr{display:block;padding:.65rem 0 .75rem;border-bottom:1px solid var(--line)}
  tbody tr:first-child{border-top:1px solid var(--line)}
  tbody th, tbody td{display:block;border:0;padding:.2rem 0;font-size:.95rem}
  tbody th{font-size:1.02rem;margin:.05rem 0 .15rem}
  tbody td .cell-label{display:block;font-size:.75rem;font-weight:650;color:var(--muted);margin:.13rem 0}
  .geometry-table{display:table;table-layout:fixed}.geometry-table thead{position:static;display:table-header-group;width:auto;height:auto;overflow:visible;clip-path:none}
  .geometry-table tbody{display:table-row-group}.geometry-table tr{display:table-row}.geometry-table td,.geometry-table th{display:table-cell;
    width:auto;font-size:.8rem;padding:.35rem .2rem;border-bottom:1px solid var(--line)}.geometry-table .cell-label{display:none}
  .geometry-table thead th:first-child{width:35%}
}
@media print{
  :root{color-scheme:light;--page:white;--text:#111;--muted:#333;--line:#aaa;--sidebar:#eee;--soft:#eee;--link:#111}
  .sidenav,.mobile,.jump,.filters,.result-count,.skip,#registry{display:none}main{padding:0;border:0}
  .wrap{display:block}h1,h2,h3{break-after:avoid}tr{break-inside:avoid}a{text-decoration:none}table{font-size:9pt}
}
"""

JS = """
const atlas = document.querySelector('#n06-application-reference');
const families = [...atlas.querySelectorAll('section.family')];
const queryField = document.querySelector('#app-query');
const familyField = document.querySelector('#app-family');
const normalize = s => s.toLocaleLowerCase().replace(/\\s+/g, ' ').trim();
const records = families.map(group => ({
  group,
  name: group.dataset.family,
  entries: [...group.querySelectorAll('tbody tr')].map(row => ({
    row, text: normalize(group.dataset.family + ' ' + row.textContent)
  }))
}));
function filterApps() {
  const terms = normalize(queryField.value).split(' ').filter(Boolean);
  let count = 0;
  for (const {group,name,entries} of records) {
    let visible = 0;
    for (const {row,text} of entries) {
      const match = (!familyField.value || familyField.value === name) && terms.every(term => text.includes(term));
      row.hidden = !match;
      if (match) visible++;
    }
    group.hidden = !visible;
    count += visible;
  }
  document.querySelector('#app-count').textContent = count === 0
    ? 'No matching applications.' : count + (count === 1 ? ' application' : ' applications');
}
queryField.addEventListener('input', filterApps);
familyField.addEventListener('change', filterApps);
document.querySelector('#reset-apps').addEventListener('click', () => {
  queryField.value = ''; familyField.value = ''; filterApps(); queryField.focus();
});
document.querySelector('#filter-controls').hidden = false;
filterApps();
for (const link of document.querySelectorAll('nav a, .jump a')) {
  link.addEventListener('click', () => {
    const destination = document.getElementById(link.hash.slice(1));
    if (destination?.classList.contains('family') && destination.hidden) {
      queryField.value = ''; familyField.value = ''; filterApps();
    }
    document.querySelector('.mobile').open = false;
  });
}
function revealRegistry() {
  if (location.hash === '#registry') document.querySelector('#registry').open = true;
}
window.addEventListener('hashchange', revealRegistry);
revealRegistry();
const navigationLinks = [...document.querySelectorAll('.sidenav nav>a')];
const sections = navigationLinks.map(link => document.getElementById(link.hash.slice(1)));
let queued = false;
function highlightCurrent() {
  queued = false;
  const eligible = sections.filter(section => section && !section.hidden && section.getBoundingClientRect().top < 130);
  const here = eligible.at(-1) || sections[0];
  for (const link of navigationLinks) {
    if (link.hash.slice(1) === here.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', () => {
  if (!queued) { queued = true; requestAnimationFrame(highlightCurrent); }
}, {passive:true});
highlightCurrent();
"""


def fragment(markdown_file):
    rendered = subprocess.run(
        ["pandoc", str(markdown_file), "-f", "gfm", "-t", "html5", "--section-divs", "--no-highlight", "--wrap=none"],
        check=True, text=True, capture_output=True,
    )
    return html.fragment_fromstring(rendered.stdout.strip())


def serial(element):
    return html.tostring(element, encoding="unicode", method="html", with_tail=False)


def heading(section):
    return section.find("h2").text_content()


def prepare_tables(root):
    for table in root.iter("table"):
        heads = table.xpath("./thead/tr/th")
        labels = [head.text_content().strip() for head in heads]
        if labels[:1] == ["CSS pixels at 100%"]:
            table.set("class", "geometry-table")
        table.set("role", "table")
        for group in table.xpath("./thead|./tbody"):
            group.set("role", "rowgroup")
        for row in table.iter("tr"):
            row.set("role", "row")
        for head in heads:
            head.set("scope", "col")
            head.set("role", "columnheader")
        for row in table.xpath("./tbody/tr"):
            cells = row.xpath("./td")
            if len(cells) != len(heads):
                raise ValueError("Expected each table row to match its column headings")
            cells[0].tag = "th"
            cells[0].set("scope", "row")
            cells[0].set("role", "rowheader")
            for label, cell in zip(labels[1:], cells[1:]):
                cell.set("role", "cell")
                hint = html.Element("span", {"class": "cell-label", "aria-hidden": "true"})
                hint.text = label
                hint.tail = cell.text
                cell.text = None
                cell.insert(0, hint)


def nav_link(target, label):
    return f'<a href="#{escape(target)}">{escape(label)}</a>'


def link_live_scenarios(standard, family_sections, index, atlas_href):
    references = {row["name"]: row["scenarioId"] for row in index["applications"]}
    scenes = index["scenarios"]
    primary = {}
    for scene in scenes:
        primary.setdefault(scene["controls"][0], scene["id"])
    for control in index["controls"]:
        if control not in primary:
            primary[control] = next(scene["id"] for scene in scenes if control in scene["controls"])

    def append_link(cell, text, url):
        link = html.Element("a", href=url)
        link.text = text
        cell.append(html.Element("br"))
        cell.append(link)

    matrix = standard.xpath('.//section[@id="choose-a-control"]/table/tbody/tr/th')
    for cell in matrix:
        name = cell.text_content()
        append_link(cell, "Try " + name, atlas_href + "#case=" + quote(primary[name], safe=""))
    for section in family_sections:
        for cell in section.xpath("table/tbody/tr/th"):
            name = cell.text_content()
            assert name in references, name
            append_link(cell, "Open live scenario", atlas_href + "#app=" + quote(name, safe=""))


def build(package_root, output, scenario_index=None, atlas_href="../atlas/GUI3-N06-Scenario-Atlas.html"):
    standard = fragment(package_root / "docs/control-standard.md")
    atlas = fragment(package_root / "docs/application-reference.md")
    registry = json.loads((package_root / "registry/primitives.registry.json").read_text())
    package = json.loads((package_root / "package.json").read_text())
    standard_id, atlas_id = standard.get("id"), atlas.get("id")
    controls = standard.xpath('.//section[@id="choose-a-control"]/table/tbody/tr/td[1]/text()')
    if set(controls) != {entry["name"] for entry in registry["entries"]}:
        raise ValueError("Control matrix and registry disagree")
    for root in [standard, atlas]:
        for link in root.xpath(".//a[@href]"):
            local = {"control-standard.md": standard_id, "application-reference.md": atlas_id,
                     "../registry/primitives.registry.json": "registry"}
            href = link.get("href")
            if href in local:
                link.set("href", "#" + local[href])
            elif not href.startswith("https://"):
                raise ValueError(f"Unresolved document link: {href}")
        for example in root.xpath(".//pre"):
            example.set("tabindex", "0")
            example.set("role", "region")
            example.set("aria-label", "Code example")
        prepare_tables(root)
    atlas.find("h1").tag = "h2"
    atlas.find("h2").set("class", "chapter")
    family_sections = [section for section in atlas.findall("section")
                       if section.xpath("table/thead/tr/th[1][text()='Application']")]
    family_names = [heading(section) for section in family_sections]
    apps = [row.find("th").text_content() for section in family_sections for row in section.xpath("table/tbody/tr")]
    if len(family_names) != 6 or len(set(apps)) != len(apps) or len(apps) != 39:
        raise ValueError("Expected 39 unique applications across six families")
    for section, name in zip(family_sections, family_names):
        section.set("class", section.get("class") + " family")
        section.set("data-family", name)
    if scenario_index:
        index = json.loads(scenario_index.read_text(encoding="utf-8"))
        link_live_scenarios(standard, family_sections, index, atlas_href)
    options = "".join(f'<option value="{escape(n)}">{escape(n)}</option>' for n in family_names)
    filter_section = html.fragment_fromstring(f"""
      <section id="application-index"><h3>Browse all {len(apps)} applications</h3>
      <div class="filters" id="filter-controls" hidden><label><span class="field-label">Search applications and interactions</span>
      <input type="search" id="app-query" autocomplete="off" placeholder="e.g. crosshair or pinned"></label>
      <label><span class="field-label">Architecture</span><select id="app-family">
      <option value="">All architectures</option>{options}</select></label><button type="button" id="reset-apps">Clear filters</button></div>
      <p id="app-count" class="result-count" role="status">{len(apps)} applications</p></section>""")
    atlas.insert(atlas.index(family_sections[0]), filter_section)
    for h in atlas.xpath("./section/h2"):
        h.tag = "h3"
    nav = '<p class="nav-title">Control standard</p>' + nav_link(standard_id, "Overview")
    nav += "".join(nav_link(s.get("id"), heading(s)) for s in standard.findall("section"))
    nav += '<p class="nav-title">Application reference</p>' + nav_link(atlas_id, "Seven design references")
    nav += nav_link("application-index", "Browse all applications")
    nav += "".join(nav_link(s.get("id"), name) for s,name in zip(family_sections,family_names))
    quick = "".join(nav_link(i, label) for i,label in [
        ("choose-a-control","18-control matrix"), ("extending-n06","Extension rules"), ("application-index","39-app reference")])
    if scenario_index:
        quick += f'<a href="{escape(atlas_href)}">Open scenario atlas</a>'
    registry_pre = escape(json.dumps(registry, indent=2, ensure_ascii=False))
    version = escape(package["version"])
    result = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark"><title>N06 control standard and application reference · GUI3</title><style>{CSS}</style></head>
<body><a class="skip" href="#content">Skip to content</a>
<header class="top"><a class="brand" href="#{standard_id}"><strong>GUI3</strong><span>Workbench engineering handbook</span></a>
<span class="version">@gui3/primitives {version}</span></header>
<details class="mobile"><summary>Contents</summary><nav aria-label="Handbook contents">{nav}</nav></details>
<div class="wrap"><aside class="sidenav"><nav aria-label="Handbook contents">{nav}</nav></aside>
<main id="content"><nav class="jump" aria-label="Quick links">{quick}</nav>{serial(standard)}{serial(atlas)}
<details id="registry"><summary>Public control registry</summary><pre tabindex="0" role="region" aria-label="Registry JSON"><code>{registry_pre}</code></pre></details></main></div>
<script>{JS}</script></body></html>"""
    dom = html.fromstring(result)
    ids = dom.xpath("//@id")
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate anchor IDs")
    broken = {link.get("href") for link in dom.xpath('//a[starts-with(@href, "#")]') if link.get("href")[1:] not in ids}
    if broken:
        raise ValueError(f"Broken internal links: {sorted(broken)}")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(result, encoding="utf-8")
    print(f"{output} · {len(controls)} controls, {len(apps)} applications, {len(family_names)} families")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package-root", type=Path, default=ROOT.parent / "gui3-primitives")
    parser.add_argument("--output", type=Path, default=ROOT / "GUI3-N06-Control-Standard.html")
    parser.add_argument("--scenario-index", type=Path)
    parser.add_argument("--atlas-href", default="../atlas/GUI3-N06-Scenario-Atlas.html")
    args = parser.parse_args()
    build(args.package_root, args.output, args.scenario_index, args.atlas_href)
