"""Check authored UI inside each specimen, independent of its card and state caption.

Run with --duplicates for a cross-catalog review of identical body markup.
That inventory is advisory: CSS-only states and return-to-host states can legitimately
use identical markup. The state-specific presence/absence contracts are release gates.
"""
import argparse
import collections
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
VOID = set("area base br col embed hr img input link meta param source track wbr".split())
CAPTIONS = {"tx-fixture-status", "sp-state-banner"}
# These aliases may intentionally show the exact same surface before or after an action.
SAME_SURFACE = [
    {"default", "open", "visible"},
    {"closed", "cancelled", "dismissed", "escape-cancelled"},
]

SSR = """
const {buildSync} = require('esbuild');
const {createRequire} = require('node:module');
const req = createRequire(process.cwd() + '/package.json');
const source = `
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {containers} from './src/catalog';
import {ContainerSpecimen} from './src/components/specimens/ContainerSpecimen';
for (const node of containers) {
  for (const {id: state} of node.states) {
    const modes = [false, true].map(compact =>
      renderToStaticMarkup(createElement(ContainerSpecimen,
        {node, state, compact, inspect: false, staticExport: true})));
    console.log(JSON.stringify([node.id, state, modes]));
  }
}`;
const bundle = buildSync({stdin: {contents: source, resolveDir: process.cwd()},
  platform: 'node', bundle: true, write: false, jsx: 'automatic',
  loader: {'.css': 'empty'}, format: 'cjs', logLevel: 'silent'});
new Function('require','module',bundle.outputFiles[0].text)(req, {exports:{}});
"""


class Body(HTMLParser):
    """Collect only specimen markup, omitting inspector metadata and frame captions."""

    def __init__(self, markup, state, capture_parts):
        super().__init__()
        self.events = []
        self.classes = collections.Counter()
        self.elements = [] if capture_parts else None
        self.words = []
        self.skipped = 0
        self.state_class = re.compile(r"(?:[\w-]*-)?state-" + re.escape(state) + r"$")
        self.feed(markup)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set(attrs.get("class", "").split())
        hidden = "hidden" in attrs or re.search(r"(?:^|;)\s*display\s*:\s*none\b", attrs.get("style", ""))
        if self.skipped or hidden or classes & CAPTIONS or tag in ("title", "desc"):
            if tag not in VOID:
                self.skipped += 1
            return
        classes = sorted(name for name in classes if not self.state_class.fullmatch(name))
        self.classes.update(classes)
        if classes:
            attrs["class"] = " ".join(classes)
        else:
            attrs.pop("class", None)
        if self.elements is not None:
            self.elements.append(attrs)
        attrs = {k: v for k, v in attrs.items() if not k.startswith("data-") and
                 k not in {"id", "for", "title", "tabindex", "aria-label", "aria-describedby", "aria-labelledby"}}
        self.events.append((tag, tuple(sorted(attrs.items()))))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if self.skipped:
            self.skipped -= 1
        else:
            self.events.append(("/" + tag,))

    def handle_data(self, data):
        if not self.skipped and (value := " ".join(data.split())):
            self.events.append((value,))
            self.words.append(value)

    def count(self, predicate):
        if predicate.startswith("."):
            return self.classes[predicate[1:]]
        if predicate.startswith("text:"):
            return " ".join(self.words).casefold().count(predicate[5:].casefold())
        if predicate.startswith("@"):
            attributes = [part.removeprefix("@").split("=", 1) for part in predicate.split(" && ")]
            return sum(all(element.get(key) == value for key, value in attributes)
                       for element in self.elements)
        raise ValueError(f"Unknown state predicate {predicate}")


def render_catalog(cases):
    result = subprocess.run(["node", "-e", SSR], cwd=ROOT, encoding="utf-8", capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr)
    modes = {"full": {}, "compact": {}}
    for line in result.stdout.splitlines():
        node, state, bodies = json.loads(line)
        capture_parts = state in cases.get(node, {}).get("contents", {})
        if len(bodies) != len(modes):
            raise ValueError(f"Missing render mode for {node}/{state}")
        for records, markup in zip(modes.values(), bodies):
            records.setdefault(node, {})[state] = Body(markup, state, capture_parts)
    return modes


def run_contracts(records, cases, mode):
    errors = []
    for node, case in cases.items():
        states = records[node]
        for state, rules in case.get("contents", {}).items():
            body = states[state]
            for condition, predicates in rules.items():
                if condition not in {"present", "absent", "counts"}:
                    raise ValueError(f"Unknown rule {node}/{state}: {condition}")
                for predicate in predicates:
                    observed = body.count(predicate)
                    if condition == "counts":
                        expected = predicates[predicate]
                        if observed != expected:
                            errors.append(f"{mode} {node}/{state} expected {expected} × {predicate}, found {observed}")
                    elif bool(observed) != (condition == "present"):
                        errors.append(f"{mode} {node}/{state} expected {condition}: {predicate}")
        for a, b in case.get("different", []):
            if states[a].events == states[b].events:
                errors.append(f"{mode} {node}/{a} and {b} differ only by metadata or captions")
    return errors


def duplicate_groups(records):
    for node, states in records.items():
        by_body = collections.defaultdict(list)
        for state, body in states.items():
            by_body[tuple(body.events)].append(state)
        for siblings in by_body.values():
            if len(siblings) > 1 and not any(set(siblings) <= known for known in SAME_SURFACE):
                yield node, siblings


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--duplicates", action="store_true", help="List same-body candidates for visual review")
    args = parser.parse_args()
    cases = json.loads((ROOT / "qa/state-presentation-cases.json").read_text(encoding="utf-8"))
    modes = render_catalog(cases)
    errors = [e for mode, records in modes.items() for e in run_contracts(records, cases, mode)]
    records = modes["full"]
    if args.duplicates:
        print("Same-body candidates (styles or equivalent outcomes can explain a match):")
        for node, states in duplicate_groups(records):
            print(f"  {node}: {', '.join(states)}")
    count = sum(len(states) for states in records.values())
    checks = sum(sum(len(ps) for rules in c.get("contents", {}).values() for ps in rules.values()) +
                 len(c.get("different", [])) for c in cases.values()) * len(modes)
    print(f"Rendered {count} full and {count} compact static snapshots. "
          f"Checked {checks} state contracts across {len(cases)} containers: {len(errors)} failures.")
    for error in errors:
        print(error, file=sys.stderr)
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
