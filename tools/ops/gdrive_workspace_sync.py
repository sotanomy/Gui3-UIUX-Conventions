#!/usr/bin/env python3
"""GUI3 Drive workspace auto-sync for every release (v0.15.0, `0 POST /files`).

With `GDRIVE_SA_JSON` (or `GDRIVE_ACCESS_TOKEN`) one token with the `drive` + `documents` scopes drives three parts:

    latest     PATCH the 5th `releases/latest` slot (polyglot action pack) and rename all 5 slots to their versioned
               asset names, then rename folder 1i7yLG_0VBOBNJXqh0_4bFI5P-vXxMqkZ to `latest (vX.Y.Z)`
    archive    fill the pre-allocated `releases/<tag>` folder slots (built-in map, else a Drive query for a folder named
               <tag> under `releases/`) with content PATCHes
    docs       Google Docs v1 `documents:batchUpdate` `replaceAllText`: `[LIVE-RELEASE: vOLD]` -> `[LIVE-RELEASE: vNEW]`

Every Drive call is a GET or an in-place PATCH of an existing file; `_guard` refuses any other method or endpoint, so no
Drive file is ever created. The only POST is the Docs `:batchUpdate` endpoint (and the OAuth token exchange).
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
LATEST_FOLDER_ID = "1i7yLG_0VBOBNJXqh0_4bFI5P-vXxMqkZ"
RELEASES_PARENT_ID = ""
ACTION_PACK_ID = "polyglot-zero-block-sidecar"
KINDS = ("zip", "info", "catalog", "sums", "action_pack")
LATEST_SLOT_IDS = {
    "zip": "1hHfHYD05zU2R9wvkrQ_Q0OLcPMpx0WLb",
    "info": "1-YUKIE4nQnOXufhwVa9OIiOsv8YvvkUp",
    "catalog": "1XJNXHdBkQi_uQp8CzgdRMaMFOlwFdAJD",
    "sums": "1tdS6f03R0QfI2uiMAxeNmQ3Eo-NPUbi3",
    "action_pack": "1nD_HBQySnAmtHdYDubs1OTP7CVhWCmGg",
}
PREALLOCATED = {
    "v0.6.0": {"folder": "11uJ-c0Z_qauUaq2q3UkWAzMdxPI9l7DO", "slots": {
        "zip": "1SUTGzRH5pNAkQdvJKzjA-QrNgK_W6xpw",
        "info": "15Tcmat2cwp81ptFTbMTmigeNnQgzYr4X",
        "catalog": "1_9sP00lqdx17lP5GttyRF4AXbA_b7W9h",
        "sums": "1bi1hBq9aqw90VhLOrE_ywGECWB8voIMw",
        "action_pack": "1ZvSztqKSQN_cuE0uFFAZvT80zlVlyVEq",
    }},
    "v0.7.0": {"folder": "1jCejEDFTRNxgleJ6uLORsbsV-S1k6OuE", "slots": {
        "zip": "1iVLczKbiTZ2uNSu3ns5YDhURXW_qmZnn",
        "info": "1o0PNXi-BUxtBbrfavHcCO9LwQXBaEnRb",
        "catalog": "1rteibAJutPUbtdmB2l3OYfMF3bOyLlwu",
        "sums": "1BBS7J-PAw0whNFRptCwOpTh_R4MpSFuz",
        "action_pack": "1ZlSQ_T-ymHUj5LuqSJWKNzR9-oIGtZ2L",
    }},
}
LIVE_DOCS = {
    "1Ej2Tv6ax7a7-q1TW2Sy_YL87WPW_xtJa0-8M2z1qisU": "GUI3 Master Playbook",
    "1WlyptFqX5fUlu89oMP56uG5EpmyRNQaYC08j7lzW_as": "GUI3 Live Wave Ledger",
    "1svdta7Nu6yOa5Jbr8xnX7lI6yiFfxatTtlxRQJWgFuo": "GUI3 Milestone Roadmap",
}
MARKER_RE = re.compile(r"\[LIVE-RELEASE: (v\d+\.\d+\.\d+(?:-[A-Za-z0-9.]+)?)\]")
DRIVE_FILE_PATH = re.compile(r"\A/drive/v3/files/[A-Za-z0-9_-]{10,128}\Z")
DRIVE_UPLOAD_PATH = re.compile(r"\A/upload/drive/v3/files/[A-Za-z0-9_-]{10,128}\Z")
DOC_PATH = re.compile(r"\A/v1/documents/[A-Za-z0-9_-]{10,128}\Z")
DOC_BATCH_PATH = re.compile(r"\A/v1/documents/[A-Za-z0-9_-]{10,128}:batchUpdate\Z")
FOLDER_MIME = "application/vnd.google-apps.folder"


def _load_gss():
    name = "_gh_multiagent_gdrive_slot_sync"
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, HERE / "gdrive_slot_sync.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def versioned_names(tag: str) -> dict[str, str]:
    return {"zip": f"github-multiagent-{tag}.zip", "info": f"github-multiagent-{tag}.RELEASE-INFO.txt",
            "catalog": f"schema-catalog-index-{tag}.json", "sums": f"SHA256SUMS-{tag}.txt",
            "action_pack": f"action-pack-{ACTION_PACK_ID}-{tag}.zip"}


# GUI3: `.github/gdrive-sync.json` replaces the plugin's built-in slot map (IDs extracted from the share URLs).
_CFG = _load_gss().SLOT_CONFIG
ASSET_PREFIX = _CFG.get("asset_prefix", "github-multiagent")
CATALOG_PREFIX = _CFG.get("catalog_prefix", "schema-catalog-index")
if _CFG.get("latest"):
    _id = _load_gss().drive_id
    LATEST_FOLDER_ID = _id(_CFG["latest"]["folder"])
    LATEST_SLOT_IDS = {kind: _id(slot["url"]) for kind, slot in _CFG["latest"]["slots"].items()}
    PREALLOCATED = {tag: {"folder": _id(a["folder"]), "slots": {k: _id(v) for k, v in a["slots"].items()}}
                    for tag, a in _CFG.get("archives", {}).items()}
    LIVE_DOCS = {_id(url): title for url, title in _CFG.get("live_docs", {}).items()}
    ACTION_PACK_ID = _CFG.get("action_pack_id", ACTION_PACK_ID)
    # No Drive query outside the GUI3 workspace: an unlisted tag has no archive unless a parent folder is configured.
    RELEASES_PARENT_ID = _id(_CFG["releases_parent"]) if _CFG.get("releases_parent") else ""


def versioned_names(tag: str) -> dict[str, str]:
    return {"zip": f"{ASSET_PREFIX}-{tag}.zip", "info": f"{ASSET_PREFIX}-{tag}.RELEASE-INFO.txt",
            "catalog": f"{CATALOG_PREFIX}-{tag}.json", "sums": f"SHA256SUMS-{tag}.txt",
            "action_pack": f"action-pack-{ACTION_PACK_ID}-{tag}.zip"}

def classify(name: str) -> str | None:
    """Map a Drive slot name (any version) to its asset kind."""
    if name.startswith("action-pack-") and name.endswith(".zip"):
        return "action_pack" if ACTION_PACK_ID in name else None
    if "RELEASE-INFO" in name:
        return "info"
    if name.startswith(CATALOG_PREFIX):
        return "catalog"
    if name.startswith("SHA256SUMS"):
        return "sums"
    if name.startswith(ASSET_PREFIX) and name.endswith(".zip"):
        return "zip"
    return None


def release_assets(release_dir) -> dict[str, Path]:
    found = dict(_load_gss().release_dir_assets(release_dir))
    packs = sorted(Path(release_dir).glob(f"packs/action-pack-{ACTION_PACK_ID}-*.zip")) + \
        sorted(Path(release_dir).glob(f"action-pack-{ACTION_PACK_ID}-*.zip"))
    if packs:
        found["action_pack"] = packs[0]
    return found


# --------------------------------------------------------------------------------------------- guarded HTTP

def _guard(method: str, url: str) -> None:
    """Allow only Drive GET/PATCH of existing files, Docs GET and Docs :batchUpdate; never POST /files."""
    parts = urllib.parse.urlsplit(url)
    if parts.scheme != "https" or parts.username or parts.password or parts.fragment:
        raise RuntimeError(f"Forbidden URL {url!r}.")
    host, path = parts.netloc, parts.path
    if host == "www.googleapis.com":
        if method == "POST" or "/files" in path and method not in ("GET", "PATCH"):
            raise RuntimeError(f"Forbidden {method} {path}: Drive files are only read or PATCHed in place (0 POST /files).")
        if method == "GET" and (path == "/drive/v3/files" or DRIVE_FILE_PATH.fullmatch(path)):
            return
        if method == "PATCH" and (DRIVE_FILE_PATH.fullmatch(path) or DRIVE_UPLOAD_PATH.fullmatch(path)):
            return
    elif host == "docs.googleapis.com":
        if method == "GET" and DOC_PATH.fullmatch(path):
            return
        if method == "POST" and DOC_BATCH_PATH.fullmatch(path):
            return
    raise RuntimeError(f"Forbidden {method} {url!r}.")


def _call(method: str, url: str, token: str, *, body: dict | None = None, urlopen=None, timeout: float = 60.0) -> dict:
    _guard(method, url)
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Authorization": f"Bearer {token}"}
    if data is not None:
        headers["Content-Type"] = "application/json; charset=UTF-8"
    request = urllib.request.Request(url, data=data, method=method, headers=headers)
    _guard(request.get_method(), request.full_url)
    opener = urlopen or urllib.request.urlopen
    try:
        with opener(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"HTTP {exc.code} for {method} {urllib.parse.urlsplit(url).path}") from None
    except urllib.error.URLError as exc:
        raise RuntimeError(f"connection error for {method} {urllib.parse.urlsplit(url).path}: {exc.reason}") from None
    try:
        doc = json.loads(raw) if raw.strip() else {}
    except json.JSONDecodeError:
        doc = {}
    return doc if isinstance(doc, dict) else {}


def drive_rename(file_id: str, name: str, token: str, urlopen=None) -> dict:
    gss = _load_gss()
    url = (f"https://www.googleapis.com/drive/v3/files/{gss.validate_slot_id(file_id)}"
           "?supportsAllDrives=true&fields=id,name")
    return _call("PATCH", url, token, body={"name": gss.sanitize_drive_filename(name)}, urlopen=urlopen)


def find_release_folder(tag: str, token: str, *, parent: str | None = None, urlopen=None) -> dict | None:
    """Pre-allocated map first, else query `releases/` for a folder named <tag> and classify its children."""
    parent = RELEASES_PARENT_ID if parent is None else parent
    if tag in PREALLOCATED:
        return {"folder": PREALLOCATED[tag]["folder"], "slots": dict(PREALLOCATED[tag]["slots"]), "source": "preallocated"}
    if not re.fullmatch(r"v[0-9A-Za-z.-]+", tag):
        raise ValueError(f"invalid tag {tag!r}")
    if not parent:
        return None
    q = f"'{parent}' in parents and name = '{tag}' and mimeType = '{FOLDER_MIME}' and trashed = false"
    url = "https://www.googleapis.com/drive/v3/files?" + urllib.parse.urlencode(
        {"q": q, "fields": "files(id,name)", "supportsAllDrives": "true", "includeItemsFromAllDrives": "true"})
    folders = _call("GET", url, token, urlopen=urlopen).get("files") or []
    if not folders:
        return None
    folder = folders[0]["id"]
    url = "https://www.googleapis.com/drive/v3/files?" + urllib.parse.urlencode(
        {"q": f"'{folder}' in parents and trashed = false", "fields": "files(id,name)", "supportsAllDrives": "true",
         "includeItemsFromAllDrives": "true", "pageSize": "100"})
    slots = {}
    for item in _call("GET", url, token, urlopen=urlopen).get("files") or []:
        kind = classify(item.get("name", ""))
        if kind and kind not in slots:
            slots[kind] = item["id"]
    return {"folder": folder, "slots": slots, "source": "drive-query"}


def _doc_text(doc: dict) -> str:
    out = []

    def walk(node):
        if isinstance(node, dict):
            if "textRun" in node:
                out.append(node["textRun"].get("content", ""))
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)
    walk(doc.get("body", {}))
    for tab in doc.get("tabs", []) or []:
        walk(tab)
    return "".join(out)


def update_doc_marker(doc_id: str, tag: str, token: str, urlopen=None) -> dict:
    new = f"[LIVE-RELEASE: {tag}]"
    doc = _call("GET", f"https://docs.googleapis.com/v1/documents/{doc_id}?includeTabsContent=true", token, urlopen=urlopen)
    old = sorted({m.group(0) for m in MARKER_RE.finditer(_doc_text(doc))} - {new})
    if not old:
        return {"doc_id": doc_id, "status": "NO_OP", "replaced": 0}
    requests = [{"replaceAllText": {"containsText": {"text": marker, "matchCase": True}, "replaceText": new}}
                for marker in old]
    res = _call("POST", f"https://docs.googleapis.com/v1/documents/{doc_id}:batchUpdate", token,
                body={"requests": requests}, urlopen=urlopen)
    replaced = sum(int((r.get("replaceAllText") or {}).get("occurrencesChanged", 0)) for r in res.get("replies", []))
    return {"doc_id": doc_id, "status": "WRITTEN", "from": old, "to": new, "replaced": replaced}


# --------------------------------------------------------------------------------------------- orchestration

def _content_patch(slot_id: str, path: Path, name: str, token: str, urlopen=None) -> dict:
    gss = _load_gss()
    data = path.read_bytes()
    res = gss.sync_slot_rest(slot_id=slot_id, file_path=path, target_name=name, media_mime_type=gss.infer_mime_type(path),
                             access_token=token, urlopen=urlopen, verify_fields=True)
    verified = res.get("drive_md5") == hashlib.md5(data).hexdigest() and str(res.get("drive_size")) == str(len(data))
    return {"slot_id": slot_id, "name": name, "file": path.name, "verified": verified}


def plan(release_dir, tag: str) -> dict:
    assets = release_assets(release_dir)
    names = versioned_names(tag)
    return {"latest": [{"kind": k, "slot_id": LATEST_SLOT_IDS[k], "rename_to": names[k],
                        "content": k == "action_pack" and k in assets} for k in KINDS],
            "latest_folder": {"id": LATEST_FOLDER_ID, "rename_to": f"latest ({tag})"},
            "archive": PREALLOCATED.get(tag, {"folder": f"drive query: releases/{tag}", "slots": {}}),
            "docs": [{"doc_id": d, "title": t, "marker": f"[LIVE-RELEASE: {tag}]"} for d, t in LIVE_DOCS.items()],
            "assets": {k: p.name for k, p in assets.items()}, "post_files_calls": 0}


def run_workspace_sync(release_dir, tag: str, token: str, *, urlopen=None, docs=None) -> dict:
    """Run latest + archive + docs; returns per-part results and an `errors` list (empty when everything verified)."""
    assets = release_assets(release_dir)
    names = versioned_names(tag)
    errors: list[str] = []
    latest = []
    if "action_pack" in assets:
        try:
            latest.append({"kind": "action_pack", **_content_patch(LATEST_SLOT_IDS["action_pack"], assets["action_pack"],
                                                                     names["action_pack"], token, urlopen)})
            if not latest[-1]["verified"]:
                errors.append("latest/action_pack: MD5 or size mismatch")
        except (RuntimeError, ValueError, OSError) as exc:
            errors.append(f"latest/action_pack: {exc}")
    else:
        errors.append("latest/action_pack: asset missing from the release dir")
    for kind in KINDS:
        if kind == "action_pack" and "action_pack" in assets:
            continue  # renamed by its content PATCH
        try:
            res = drive_rename(LATEST_SLOT_IDS[kind], names[kind], token, urlopen)
            latest.append({"kind": kind, "renamed": res.get("name", names[kind])})
        except (RuntimeError, ValueError) as exc:
            errors.append(f"latest/{kind} rename: {exc}")
    try:
        folder = drive_rename(LATEST_FOLDER_ID, f"latest ({tag})", token, urlopen).get("name", f"latest ({tag})")
    except (RuntimeError, ValueError) as exc:
        folder = None
        errors.append(f"latest folder rename: {exc}")
    archive = {"status": "NO_OP", "reason": f"no pre-allocated releases/{tag} folder"}
    try:
        target = find_release_folder(tag, token, urlopen=urlopen)
    except (RuntimeError, ValueError) as exc:
        target = None
        errors.append(f"archive lookup: {exc}")
    if target:
        archive = {"status": "WRITTEN", "folder": target["folder"], "source": target["source"], "slots": []}
        for kind in KINDS:
            if kind not in target["slots"] or kind not in assets:
                if kind in target["slots"]:
                    errors.append(f"archive/{kind}: asset missing from the release dir")
                continue
            try:
                res = _content_patch(target["slots"][kind], assets[kind], names[kind], token, urlopen)
                archive["slots"].append({"kind": kind, **res})
                if not res["verified"]:
                    errors.append(f"archive/{kind}: MD5 or size mismatch")
            except (RuntimeError, ValueError, OSError) as exc:
                errors.append(f"archive/{kind}: {exc}")
    doc_results = []
    for doc_id in (docs if docs is not None else LIVE_DOCS):
        try:
            doc_results.append(update_doc_marker(doc_id, tag, token, urlopen))
        except (RuntimeError, ValueError) as exc:
            doc_results.append({"doc_id": doc_id, "status": "FAILED", "error": str(exc)[:200]})
            errors.append(f"doc {doc_id}: {exc}")
    return {"latest": latest, "latest_folder": folder, "archive": archive, "docs": doc_results, "errors": errors,
            "post_files_calls": 0}


def main(argv=None) -> int:
    p = argparse.ArgumentParser(prog="gdrive_workspace_sync", description=__doc__.splitlines()[0])
    p.add_argument("--release-dir", required=True)
    p.add_argument("--tag", required=True)
    p.add_argument("--dry-run", action="store_true")
    args = p.parse_args(argv)
    if args.dry_run:
        print(json.dumps(plan(args.release_dir, args.tag), indent=2))
        return 0
    token = _load_gss().resolve_access_token()
    report = run_workspace_sync(args.release_dir, args.tag, token)
    print(json.dumps(report, indent=2))
    return 0 if not report["errors"] else 1


if __name__ == "__main__":
    sys.exit(main())
