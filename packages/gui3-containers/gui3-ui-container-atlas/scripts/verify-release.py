"""Verify the editable and rendered release artifacts against the checkout's catalog."""
import argparse
import hashlib
import json
import posixpath
import re
import subprocess
import sys
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit
from zipfile import BadZipFile, ZipFile


ROOT = Path(__file__).resolve().parents[1]
STATIC_INDEX = "html/index.html"
BENCHMARK_INDEX = "benchmark-index.html"
THEME_ROOTS = {"light":"html/", **{theme: f"html/{theme}/" for theme in ("dark","hc-dark","hc-light")}}
SAMPLES = (
    "affine.note-visibility", "affine.frame-order", "craft.window-tabs", "tldraw.camera",
    "atlas-templates.signal-track-actions", "atlas-templates.track-settings",
    "atlas-templates.mixed-selection", "atlas-templates.capture-properties",
)
GITHUB_RELEASE_DOWNLOADS = (
    "https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0"
)
CSS_URL = re.compile(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)""", re.I)
CSS_IMPORT = re.compile(r"""@import\s+["']([^"']+)["']""", re.I)


class VerificationError(Exception):
    pass


def require(ok, message):
    if not ok:
        raise VerificationError(message)


def catalog():
    # Read the same TypeScript catalog as the workbench. esbuild is installed with Vite.
    reader = """
        const code = require('esbuild').buildSync({
          stdin: { contents: `
            import {containers} from './src/catalog';
            import {atlasReferences} from './src/catalog/reference-atlas';
            console.log(JSON.stringify({
              nodes: Object.fromEntries(containers.map(n => [n.id, n.states.map(s => s.id)])),
              references: atlasReferences
            }));
          `, resolveDir: process.cwd() },
          platform: 'node', format: 'cjs', bundle: true, write: false, jsx: 'automatic', loader: {'.css':'empty'}
        }).outputFiles[0].text;
        new Function('require',code)(require);
    """
    result = subprocess.run(["node", "-e", reader], cwd=ROOT, capture_output=True, text=True)
    require(result.returncode == 0, f"Could not read installed catalog. Run npm ci first.\n{result.stderr}")
    return json.loads(result.stdout)


def members(archive, marker):
    names = [entry.filename for entry in archive.infolist() if not entry.is_dir()]
    require(names and len(names) == len(set(names)), f"{archive.filename}: empty archive or duplicate members")
    for name in names:
        parts = PurePosixPath(name).parts
        require(not name.startswith("/") and ".." not in parts and "\\" not in name,
                f"{archive.filename}: unsafe member {name}")
        require(not name.lower().endswith(".zip"), f"{archive.filename}: nested ZIP {name}")
    roots = {name[:-len(marker)] for name in names if name == marker or name.endswith("/" + marker)}
    roots = {prefix for prefix in roots if all(name.startswith(prefix) for name in names)}
    require(len(roots) == 1, f"{archive.filename}: cannot identify a common archive root containing {marker}")
    prefix = roots.pop()
    return {name[len(prefix):]: name for name in names}


def check_source(archive, states):
    files = members(archive, "package.json")
    require(archive.testzip() is None, f"{archive.filename}: checksum failure")
    require(not any(p.split("/")[0] in {"dist", "node_modules", "html", ".git"} for p in files),
            "Source archive includes a build, dependencies, or generated HTML")
    for expected in ("generator/generate-html.mjs", "scripts/new-template.mjs", "scripts/verify-release.py",
                     "src/templates/registry.ts", "src/catalog/index.ts", "src/main.tsx"):
        require(expected in files, f"Missing source entry point: {expected}")
    modules = [p for p in files if p.startswith("generator/") and p.endswith((".mjs", ".js", ".ts"))]
    require(len(modules) > 1, "Generator archive is missing its support modules")
    for name, member in files.items():
        path = ROOT / name
        require(path.is_file() and archive.read(member) == path.read_bytes(), f"Missing or stale source: {name}")
    for directory in ("src", "generator", "scripts/new-template"):
        for path in (ROOT / directory).rglob("*"):
            if not path.is_file():
                continue
            rel = path.relative_to(ROOT).as_posix()
            require(rel in files, f"Missing editable source: {rel}")
    templates = [node.partition(".")[2] for node in states if node.startswith("atlas-templates.")]
    require(templates, "No registered atlas templates in the release catalog")
    for template in templates:
        for name in ("index.ts", "metadata.ts", "Specimen.tsx"):
            entry = f"src/templates/{template}/{name}"
            require(entry in files, f"Missing independent template source: {entry}")
    return len(files)


VOID = frozenset("area base br col embed hr img input link meta param source track wbr".split())


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.refs = []
        self.theme = None
        self.nav_stack = []
        self.nav_groups = []
        self.depth = 0
        self.stylesheets = []
        self.title = []
        self.in_title = False
        self.scripts = []
        self.event_attributes = []
        self.styles = []
        self.specimens = 0
        self.specimen_depth = 0
        self.specimen_hash = hashlib.sha256()
        self.part_targets = []
        self.spec_terms = set()
        self.spec_depth = None
        self.in_spec_term = False
        self.in_style = False
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, values):
        attrs = dict(values)
        if tag not in VOID:
            self.depth += 1
        if tag == "html":
            self.theme = attrs.get("data-gui3-theme")
        if tag == "title":
            self.in_title = True
        if tag == "nav" or attrs.get("role") == "navigation":
            group = []
            self.nav_groups.append(group)
            self.nav_stack.append((self.depth, group))
        if tag == "a" and attrs.get("href") and self.nav_stack:
            current = attrs.get("aria-current") not in (None, "", "false")
            self.nav_stack[-1][1].append((attrs["href"], current))
        if tag == "link" and "stylesheet" in (attrs.get("rel") or "").lower().split():
            self.stylesheets.append(attrs.get("href"))
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "section" and attrs.get("id") == "design-spec":
            self.spec_depth = self.depth
        if self.spec_depth is not None and tag == "dt":
            self.in_spec_term = True
        if tag == "a" and attrs.get("name"):
            self.ids.add(attrs["name"])
        if self.specimen_depth:
            # Compare only the rendered specimen contents, independent of the state label in the page shell.
            if tag not in VOID:
                self.specimen_depth += 1
            visual = [(key, value) for key, value in values if key in {
                "class", "style", "width", "height", "x", "y", "d", "fill", "transform", "checked", "open", "selected", "value",
            }]
            self.specimen_hash.update(repr((tag, visual)).encode())
        elif "specimen-frame" in (attrs.get("class") or "").split():
            self.specimens += 1
            self.specimen_depth = 1
        if attrs.get("data-inspect"):
            self.part_targets.append((attrs["data-inspect"], attrs.get("title"), attrs.get("aria-details")))
        if tag == "script" and attrs.get("type") not in ("application/json", "application/ld+json"):
            self.scripts.append(attrs.get("src") or "(inline)")
        if tag == "style":
            self.in_style = True
        if attrs.get("style"):
            self.styles.append(attrs["style"])
        self.event_attributes.extend(key for key in attrs if key.startswith("on"))
        for key in ("href", "src", "poster", "xlink:href"):
            if attrs.get(key):
                self.refs.append((tag, attrs[key]))
        if tag == "base":
            require(not attrs.get("href"), "Static navigation must use each file's own location")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag not in VOID:
            if self.spec_depth == self.depth:
                self.spec_depth = None
            if tag == "dt":
                self.in_spec_term = False
            if self.nav_stack and self.nav_stack[-1][0] == self.depth:
                self.nav_stack.pop()
            self.depth -= 1
        if self.specimen_depth and tag not in VOID:
            self.specimen_depth -= 1
        if tag == "style":
            self.in_style = False

    def handle_data(self, text):
        if self.in_title:
            self.title.append(text.strip())
        if self.in_spec_term:
            self.spec_terms.add(text.strip())
        if self.specimen_depth:
            self.specimen_hash.update(text.strip().encode())
        if self.in_style:
            self.styles.append(text)


def css_urls(css):
    for match in CSS_URL.finditer(css):
        yield next(group for group in match.groups() if group is not None)
    yield from CSS_IMPORT.findall(css)


def destination(origin, ref, navigation):
    ref = ref.strip()
    require(not ref.lower().startswith("javascript:"), f"{origin}: executable URL")
    url = urlsplit(ref)
    if url.scheme or url.netloc:
        if url.scheme == "data" and not navigation:
            return None
        require(navigation and (url.scheme in {"http", "https", "mailto", "tel"} or (not url.scheme and url.netloc)),
                f"{origin}: nonlocal asset or unsupported URI {ref[:120]}")
        return None
    target = unquote(url.path)
    require(not target.startswith("/") and "\\" not in target, f"{origin}: not a relative file URL: {ref}")
    target = posixpath.normpath(posixpath.join(posixpath.dirname(origin), target)) if target else origin
    require(not (target == ".." or target.startswith("../")), f"{origin}: link escapes output archive: {ref}")
    return target, unquote(url.fragment)


def verify_theme_control(page, name, counterparts):
    for group in page.nav_groups:
        targets = []
        for href, current in group:
            dest = destination(name, href, True)
            if dest:
                targets.append((dest[0], current))
        if len(targets) == len(THEME_ROOTS) and set(targets) == {(p, p == name) for p in counterparts}:
            return
    raise VerificationError(f"{name}: theme control must identify the current page and link to each equivalent theme")


def reachable(start, links, allowed):
    reached = set()
    queue = [start]
    while queue:
        source = queue.pop()
        if source not in reached:
            reached.add(source)
            queue.extend(links[source] & allowed)
    return reached


def verify_static(archive, files, states, references):
    pages = {}
    css = {}
    for name, member in files.items():
        require(not ({"src", "generator", "node_modules", ".git"} & set(PurePosixPath(name).parts))
                and not name.endswith((".ts", ".tsx", ".tsbuildinfo", ".py", ".jsx")),
                f"Editable source in HTML output: {name}")
        if name.endswith(".html"):
            pages[name] = Page(archive.read(member).decode("utf-8"))
        if name.endswith(".css"):
            css[name] = archive.read(member).decode("utf-8")
    require("index.html" in pages and pages["index.html"].scripts, "Missing interactive workbench entry or script")
    require(any(ref != "(inline)" for ref in pages["index.html"].scripts), "Workbench entry does not link a JS bundle")

    state_paths = {f"pages/{node}/{state}.html" for node, slots in states.items() for state in slots}
    screens = state_paths | {f"pages/{node}/index.html" for node in states} | {"index.html", BENCHMARK_INDEX}
    themed_pages = {root + screen: theme for theme, root in THEME_ROOTS.items() for screen in screens}
    actual = {p for p in pages if p.startswith("html/")}
    require(actual == set(themed_pages), f"Paired HTML trees differ from catalog: {sorted(set(themed_pages) ^ actual)[:8]}")
    require(not any(p.startswith("html/dark/") and p not in actual for p in files),
            "Dark output contains duplicate assets. Theme pages should share html/assets.")
    shared_assets = {}
    for name, member in files.items():
        if name.startswith("html/assets/"):
            digest = hashlib.sha256(archive.read(member)).digest()
            require(digest not in shared_assets, f"{name}: duplicates shared asset {shared_assets.get(digest)}")
            shared_assets[digest] = name
    local_counts = defaultdict(int)
    graph = defaultdict(set)
    resources = defaultdict(set)
    for name, page in pages.items():
        theme = themed_pages.get(name)
        route = name.removeprefix(THEME_ROOTS[theme]) if theme else None
        if theme:
            require(page.theme == theme, f"{name}: expected the {theme} document theme")
            require(not page.scripts and not page.event_attributes, f"{name}: standalone page contains executable JS")
        if route in state_paths:
            require(page.specimens >= 1, f"{name}: missing rendered specimen")
            require({"Trigger", "Visible result", "Acceptance", "Owner", "Geometry", "Keyboard"} <= page.spec_terms,
                    f"{name}: incomplete state design spec")
            for part, tooltip, details in page.part_targets:
                require(tooltip and details in page.ids, f"{name}: missing offline inspector details for {part}")
        if route == BENCHMARK_INDEX:
            urls = {ref for tag, ref in page.refs if tag == "a"}
            for reference in references:
                product = reference["id"]
                require("reference-" + product in page.ids, f"{name}: missing benchmark for {product}")
                require({reference["officialUrl"], reference["matrixUrl"]} <= urls, f"{name}: missing sources for {product}")
                if example := reference.get("example"):
                    target = f'pages/{example["containerId"]}/{example["stateId"]}.html#design-spec'
                    require(target in urls, f"{name}: missing exact state example for {product}")
        for tag, ref in page.refs:
            dest = destination(name, ref, tag == "a")
            if not dest:
                continue
            target, fragment = dest
            if theme:
                local_counts[theme] += 1
            require(target in files, f"{name}: missing target for {ref}")
            if fragment and target in pages and target.startswith("html/"):
                require(fragment in pages[target].ids, f"{name}: missing anchor {ref}")
            if tag == "a" and target in pages:
                graph[name].add(target)
            if tag != "a":
                resources[name].add(target)
    for name, text in [*css.items(), *((p, "\n".join(d.styles)) for p, d in pages.items())]:
        for ref in css_urls(text):
            dest = destination(name, ref, False)
            if dest:
                require(dest[0] in files, f"{name}: missing CSS asset {ref}")
                resources[name].add(dest[0])
    # Compare equivalent routes and ensure ordinary navigation stays in the selected theme.
    styles_by_path = {}
    for theme, root in THEME_ROOTS.items():
        themed_set = {root + route for route in screens}
        alternate = THEME_ROOTS["dark" if theme == "light" else "light"]
        for route in screens:
            name = root + route
            other_name = alternate + route
            page = pages[name]
            equivalents = {prefix + route for prefix in THEME_ROOTS.values()}
            verify_theme_control(page, name, equivalents)
            require(not (graph[name] & actual) - themed_set - equivalents,
                    f"{name}: navigation changes theme and route together")
            require(page.title and page.title == pages[other_name].title,
                    f"{name}: alternate theme changes the page title")
            if route != "index.html":
                require(root + "index.html" in graph[name], f"{name}: missing link to its own theme index")
            styles = []
            for ref in page.stylesheets:
                dest = destination(name, ref or "", False)
                require(dest and dest[0].startswith("html/assets/"), f"{name}: stylesheet must use the shared asset directory")
                styles.append(dest[0])
            require(styles and len(styles) == len(set(styles)), f"{name}: missing or repeated page stylesheet")
            styles_by_path[name] = styles
        for node, slots in states.items():
            folder = root + f"pages/{node}/"
            siblings = {folder + state + ".html" for state in slots}
            for name in siblings:
                if len(siblings) > 1:
                    require(bool((graph[name] & siblings) - {name}), f"{name}: missing sibling state in {theme}")
        for node in SAMPLES:
            require(node in states, f"Missing reference specimen: {node}")
            signatures = {pages[root + f"pages/{node}/{state}.html"].specimen_hash.digest() for state in states[node]}
            require(len(signatures) == len(states[node]), f"{node}: identical sampled state markup in {theme}")
        reached = reachable(root + "index.html", graph, themed_set)
        require(themed_set == reached, f"{theme} index cannot reach {sorted(themed_set - reached)[:5]}")
    for route in screens:
        base = THEME_ROOTS["light"] + route
        for root in THEME_ROOTS.values():
            name = root + route
            require(styles_by_path[name] == styles_by_path[base], f"{name}: theme variants do not share stylesheets")
            require(pages[name].part_targets == pages[base].part_targets, f"{name}: theme variants expose different anatomy")
    font_suffixes = (".woff", ".woff2", ".ttf", ".otf")
    used_styles = {sheet for sheets in styles_by_path.values() for sheet in sheets}
    require(any(target.endswith(font_suffixes) for sheet in used_styles for target in resources[sheet]),
            "Static stylesheets do not reference a packaged local font")
    return len(state_paths), len(pages), local_counts


def compare_output(archive, files):
    # The packaged workbench entry adds a distribution marker. Its asset links are checked above.
    for name, member in files.items():
        if name == "index.html":
            continue
        path = ROOT / "dist" / name
        require(path.is_file() and archive.read(member) == path.read_bytes(), f"Missing or stale HTML output: {name}")


def check_release_links(version):
    probe = """
        const code = require('esbuild').buildSync({
          stdin: { contents: `
            import { atlasVersion, releaseFile, releaseFilename } from './src/lib/release-files';
            const kinds = ['standalone', 'source', 'html'];
            const read = (mode) => {
              globalThis.document = {
                querySelector: () => (mode ? { content: mode } : null),
              };
              return Object.fromEntries(kinds.map(k => [k, releaseFile(k)]));
            };
            console.log(JSON.stringify({
              atlasVersion,
              filenames: Object.fromEntries(kinds.map(k => [k, releaseFilename(k)])),
              local: read(undefined),
              standalone: read('standalone'),
              offlineHtml: read('offline-html'),
              sibling: read('sibling'),
            }));
          `, resolveDir: process.cwd() },
          platform: 'node', format: 'cjs', bundle: true, write: false
        }).outputFiles[0].text;
        new Function('require', code)(require);
    """
    result = subprocess.run(["node", "-e", probe], cwd=ROOT, capture_output=True, text=True)
    require(result.returncode == 0, f"Could not evaluate release-files.ts:\n{result.stderr}")
    resolved = json.loads(result.stdout)
    require(resolved["atlasVersion"] == version, f"atlasVersion {resolved['atlasVersion']} != {version}")
    expected_names = {
        "standalone": f"ui-container-atlas-v{version}.html",
        "source": f"ui-container-atlas-v{version}-source.zip",
        "html": f"ui-container-atlas-v{version}-html.zip",
    }
    require(resolved["filenames"] == expected_names, f"Unexpected release filenames: {resolved['filenames']}")
    require(resolved["local"] == {k: f"./downloads/{v}" for k, v in expected_names.items()},
            f"Unexpected local download links: {resolved['local']}")
    expected_github = {k: f"{GITHUB_RELEASE_DOWNLOADS}/{v}" for k, v in expected_names.items()}
    require(resolved["standalone"] == expected_github and resolved["offlineHtml"] == expected_github,
            "Packaged download links do not resolve to the GitHub Release")
    require(resolved["sibling"] == {k: f"./{v}" for k, v in expected_names.items()},
            f"Unexpected sibling download links: {resolved['sibling']}")


def check_versions_and_standalone(version, prefix, source, html, html_files):
    check_release_links(version)
    manifest = json.loads(source.read(members(source, "package.json")["package.json"]).decode("utf-8"))
    lock = json.loads(source.read(members(source, "package.json")["package-lock.json"]).decode("utf-8"))
    source_version = source.read(members(source, "package.json")["VERSION"]).decode("utf-8").strip()
    require(source_version == version and manifest.get("version") == version
            and lock.get("version") == version and lock.get("packages", {}).get("", {}).get("version") == version,
            f"Source archive version metadata does not match v{version}")
    standalone_path = Path(f"{prefix}.html")
    require(standalone_path.is_file(), f"Missing standalone HTML: {standalone_path}")
    standalone_text = standalone_path.read_text(encoding="utf-8")
    require('<meta name="atlas-distribution" content="standalone">' in standalone_text,
            "Standalone HTML is missing its atlas-distribution marker")
    require(GITHUB_RELEASE_DOWNLOADS in standalone_text and f'"{version}"' in standalone_text
            and "ui-container-atlas-v" in standalone_text,
            "Standalone HTML is missing versioned GitHub Release download resolution")
    require("chatgpt.site/downloads/" not in standalone_text,
            "Standalone HTML still points versioned downloads at the legacy hosted site")
    offline_entry = html.read(html_files["index.html"]).decode("utf-8")
    require('<meta name="atlas-distribution" content="offline-html">' in offline_entry,
            "Offline HTML entry is missing its atlas-distribution marker")
    bundle_js = "\n".join(
        html.read(member).decode("utf-8")
        for name, member in html_files.items()
        if name.startswith("assets/") and name.endswith(".js")
    )
    require(GITHUB_RELEASE_DOWNLOADS in bundle_js and f'"{version}"' in bundle_js
            and "ui-container-atlas-v" in bundle_js,
            "Offline HTML workbench bundle is missing versioned GitHub Release download resolution")
    require("chatgpt.site/downloads/" not in bundle_js,
            "Offline HTML workbench bundle still points versioned downloads at the legacy hosted site")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", default=(ROOT / "VERSION").read_text().strip())
    args = parser.parse_args()
    data = catalog()
    states = data["nodes"]
    prefix = ROOT / "dist/downloads" / f"ui-container-atlas-v{args.version}"
    with ZipFile(f"{prefix}-source.zip") as source, ZipFile(f"{prefix}-html.zip") as html:
        source_count = check_source(source, states)
        files = members(html, STATIC_INDEX)
        require(html.testzip() is None, "HTML archive checksum failure")
        check_versions_and_standalone(args.version, prefix, source, html, files)
        state_count, page_count, local_counts = verify_static(html, files, states, data["references"])
        compare_output(html, files)
        print(f"Verified v{args.version}: {source_count} editable files, {len(states)} containers, "
              f"{state_count} state routes in {len(THEME_ROOTS)} themes, {page_count} HTML files, "
              f"{sum(local_counts.values())} local references.")


if __name__ == "__main__":
    try:
        main()
    except (VerificationError, BadZipFile, OSError, ImportError) as error:
        sys.exit(str(error))
