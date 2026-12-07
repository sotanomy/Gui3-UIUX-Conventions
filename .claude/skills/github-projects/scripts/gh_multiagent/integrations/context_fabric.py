"""Thin-pointer context fabric: a < 2 KB card on the board, full artifacts in Drive / SharePoint.

Pure functions build, render and parse the card and plan in-place sync operations. `execute`
runs a plan through an injectable transport. Drive files are only ever PATCHed (never created);
SharePoint uploads are Microsoft Graph PUTs to an existing library path or item id.
"""
import hashlib
import os
import re
import urllib.parse
import urllib.request
from pathlib import Path

CARD_LIMIT = 2048
OPEN = "<!-- github-multiagent context-fabric v1 -->"
CLOSE = "<!-- /github-multiagent context-fabric -->"
REQUIRED = ("gdrive_doc_url", "sharepoint_page_url", "ai_context_ref", "write_cone_sha256", "verify_cmd")
OPTIONAL = ("title", "note")
DRIVE_HOSTS = ("docs.google.com", "drive.google.com")
SHA_RE = re.compile(r"\A[0-9a-f]{64}\Z")
DRIVE_ID_RE = re.compile(r"\A[A-Za-z0-9_-]{10,128}\Z")
DRIVE_BASE = "https://www.googleapis.com/upload/drive/v3/files/"
GRAPH_BASE = "https://graph.microsoft.com/v1.0"
LINE_RE = re.compile(r"^- ([a-z_0-9]+): `?(.*?)`?$")


def write_cone_sha256(paths):
    """sha256 hex over the sorted, de-duplicated write-cone paths (newline separated)."""
    return hashlib.sha256("\n".join(sorted(set(paths))).encode()).hexdigest()


def _https(url, name):
    parts = urllib.parse.urlsplit(url) if isinstance(url, str) else None
    if not parts or parts.scheme != "https" or not parts.hostname or any(c.isspace() for c in url):
        raise ValueError(f"{name} must be an https URL")
    return parts.hostname.lower()


def validate_drive_url(url):
    if _https(url, "gdrive_doc_url") not in DRIVE_HOSTS:
        raise ValueError("gdrive_doc_url host must be docs.google.com or drive.google.com")
    return url


def validate_sharepoint_url(url):
    host = _https(url, "sharepoint_page_url")
    if not host.endswith(".sharepoint.com") or host == ".sharepoint.com":
        raise ValueError("sharepoint_page_url host must be *.sharepoint.com")
    return url


def validate_sha256(value):
    if not isinstance(value, str) or not SHA_RE.fullmatch(value):
        raise ValueError("write_cone_sha256 must be 64 lowercase hex characters")
    return value


def _validate(card):
    for key in REQUIRED:
        value = card.get(key)
        if not isinstance(value, str) or not value.strip() or "\n" in value or "`" in value:
            raise ValueError(f"{key} is required and must be a single-line string without backticks")
    validate_drive_url(card["gdrive_doc_url"])
    validate_sharepoint_url(card["sharepoint_page_url"])
    validate_sha256(card["write_cone_sha256"])


def _render(card, title, note):
    lines = [OPEN]
    if title:
        lines.append(f"**{title}**")
    lines += [f"- {key}: `{card[key]}`" for key in REQUIRED]
    if note:
        lines.append(f"> {note}")
    lines.append(CLOSE)
    return "\n".join(lines) + "\n"


def _clean(text):
    return " ".join(str(text or "").split()).replace("`", "'")


def build_card(gdrive_doc_url, sharepoint_page_url, ai_context_ref, write_cone_sha256, verify_cmd,
               title="", note=""):
    """Render the card. Optional title/note are trimmed deterministically (note shrunk by
    characters, then dropped, then the title) until the card is < 2048 UTF-8 bytes. ValueError
    when the required pointers alone do not fit."""
    card = {"gdrive_doc_url": gdrive_doc_url, "sharepoint_page_url": sharepoint_page_url,
            "ai_context_ref": ai_context_ref, "write_cone_sha256": write_cone_sha256, "verify_cmd": verify_cmd}
    _validate(card)
    title, note = _clean(title), _clean(note)
    size = lambda t: len(t.encode())
    text = _render(card, title, note)
    while size(text) >= CARD_LIMIT and note:
        over = size(text) - CARD_LIMIT + 1
        note = note[:max(0, len(note) - max(over, 2))].rstrip()
        note = note[:-1].rstrip() + "…" if note else ""
        text = _render(card, title, note)
    while size(text) >= CARD_LIMIT and title:
        over = size(text) - CARD_LIMIT + 1
        title = title[:max(0, len(title) - max(over, 2))].rstrip()
        title = title[:-1].rstrip() + "…" if title else ""
        text = _render(card, title, note)
    if size(text) >= CARD_LIMIT:
        raise ValueError(f"required pointers exceed the {CARD_LIMIT}-byte card limit ({size(text)} bytes)")
    return text


def parse_card(text):
    """Inverse of build_card: dict of the five pointer fields plus title/note ('' when absent).
    Returns None when the marker block is absent."""
    start = text.find(OPEN)
    end = text.find(CLOSE, start + 1)
    if start < 0 or end < 0:
        return None
    out = {"title": "", "note": ""}
    for line in text[start + len(OPEN):end].strip().splitlines():
        if line.startswith("**") and line.endswith("**") and len(line) > 4:
            out["title"] = line[2:-2]
        elif line.startswith("> "):
            out["note"] = line[2:]
        else:
            m = LINE_RE.match(line)
            if m and m.group(1) in REQUIRED:
                out[m.group(1)] = m.group(2)
    missing = [k for k in REQUIRED if k not in out]
    if missing:
        raise ValueError(f"card is missing fields: {', '.join(missing)}")
    return out


def replace_card(body, card_text):
    """Swap the card in an Issue/Project body, or append it when none exists."""
    start = body.find(OPEN)
    end = body.find(CLOSE, start + 1) if start >= 0 else -1
    if start >= 0 and end >= 0:
        return body[:start] + card_text.rstrip("\n") + body[end + len(CLOSE):]
    return body.rstrip("\n") + ("\n\n" if body.strip() else "") + card_text


# ---- sync planning -------------------------------------------------------------------------

def plan_sync(artifacts, slot_map, targets=("drive", "sharepoint"), site_id=""):
    """artifacts: [{"name", "content": str|bytes, "mime"?}]. slot_map: {name: {"drive_file_id",
    "sharepoint_path" | "sharepoint_item_id"}}. Returns {"operations": [...], "missing_slots": [...]}.
    Operations are PATCH (Drive media update) or PUT (Graph content upload); never a create. An
    artifact without a slot for a requested target is flagged, not created."""
    ops, missing = [], []
    for art in artifacts:
        name = art["name"]
        data = art["content"].encode() if isinstance(art["content"], str) else bytes(art["content"])
        slot = slot_map.get(name) or {}
        mime = art.get("mime") or "application/octet-stream"
        sha = hashlib.sha256(data).hexdigest()
        if "drive" in targets:
            fid = slot.get("drive_file_id")
            if not fid:
                missing.append({"name": name, "target": "drive", "reason": "no pre-allocated Drive file id; service accounts must not create Drive files"})
            elif not isinstance(fid, str) or fid.startswith("-") or not DRIVE_ID_RE.fullmatch(fid):
                raise ValueError(f"invalid Drive file id for {name}")
            else:
                ops.append({"target": "drive", "name": name, "method": "PATCH", "mime": mime, "sha256": sha, "body": data,
                            "url": f"{DRIVE_BASE}{fid}?uploadType=media&supportsAllDrives=true"})
        if "sharepoint" in targets:
            path, item = slot.get("sharepoint_path"), slot.get("sharepoint_item_id")
            if not site_id or not (path or item):
                missing.append({"name": name, "target": "sharepoint", "reason": "no site id or SharePoint path/item slot"})
            else:
                base = f"{GRAPH_BASE}/sites/{urllib.parse.quote(site_id, safe=',')}/drive"
                if item:
                    url = f"{base}/items/{urllib.parse.quote(str(item), safe='')}/content"
                else:
                    clean = "/".join(p for p in str(path).split("/") if p not in ("", ".", ".."))
                    url = f"{base}/root:/{urllib.parse.quote(clean)}:/content"
                ops.append({"target": "sharepoint", "name": name, "method": "PUT", "mime": mime, "sha256": sha, "body": data, "url": url})
    return {"operations": ops, "missing_slots": missing}


def describe(plan):
    """JSON-able view of a plan (no bodies)."""
    ops = [{k: v for k, v in op.items() if k != "body"} | {"bytes": len(op["body"])} for op in plan["operations"]]
    return {"operations": ops, "missing_slots": plan["missing_slots"]}


def urllib_transport(method, url, headers, body):
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:  # noqa: S310 - https URLs only (checked in execute)
            return resp.status, resp.read()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read()[:1024]


TOKEN_ENV = {"drive": "GDRIVE_ACCESS_TOKEN", "sharepoint": "SHAREPOINT_ACCESS_TOKEN"}


def execute(plan, transport, tokens):
    """Run operations through transport(method, url, headers, body) -> (status, bytes).
    tokens: {"drive": ..., "sharepoint": ...}. Refuses POST and non-https. Secrets never returned."""
    results = []
    for op in plan["operations"]:
        if op["method"] not in ("PATCH", "PUT") or not op["url"].startswith("https://"):
            raise ValueError("only https PATCH/PUT in-place updates are allowed")
        token = tokens.get(op["target"])
        if not token:
            results.append({"name": op["name"], "target": op["target"], "status": "skipped", "reason": f"{TOKEN_ENV[op['target']]} not set"})
            continue
        headers = {"Authorization": f"Bearer {token}", "Content-Type": op["mime"]}
        status, _ = transport(op["method"], op["url"], headers, op["body"])
        results.append({"name": op["name"], "target": op["target"], "status": "ok" if 200 <= status < 300 else "error", "http": status})
    return results


def context_sync(args, transport=None, environ=None):
    """Sync full artifacts into existing Drive / SharePoint slots; dry-run unless dry_run is False.

    args keys: files [{"name", "path"|"content", "mime"?}], slots {name: {...}} (see plan_sync),
    site_id, targets (default both), dry_run (default True), and optionally the card inputs
    gdrive_doc_url, sharepoint_page_url, ai_context_ref, write_cone_paths, verify_cmd, title, note.
    Tokens come only from env GDRIVE_ACCESS_TOKEN / SHAREPOINT_ACCESS_TOKEN. Returns a JSON-able
    report: {"dry_run", "operations", "missing_slots", "results", "skipped", "card"}."""
    environ = os.environ if environ is None else environ
    dry = args.get("dry_run", True)
    arts = []
    for f in args.get("files", []):
        content = f["content"] if "content" in f else Path(f["path"]).read_bytes()
        arts.append({"name": f["name"], "content": content, "mime": f.get("mime")})
    plan = plan_sync(arts, args.get("slots", {}), tuple(args.get("targets", ("drive", "sharepoint"))), args.get("site_id", ""))
    tokens = {t: environ.get(var, "").strip() for t, var in TOKEN_ENV.items()}
    report = {"dry_run": bool(dry), **describe(plan), "results": [], "skipped": [], "card": None}
    if all(k in args for k in ("gdrive_doc_url", "sharepoint_page_url", "ai_context_ref", "verify_cmd")):
        report["card"] = build_card(args["gdrive_doc_url"], args["sharepoint_page_url"], args["ai_context_ref"],
                                    write_cone_sha256(args.get("write_cone_paths", [])), args["verify_cmd"],
                                    args.get("title", ""), args.get("note", ""))
    if dry:
        return report
    needed = {op["target"] for op in plan["operations"]}
    report["skipped"] = [f"{TOKEN_ENV[t]} not set; skipped {t}" for t in sorted(needed) if not tokens[t]]
    if any(tokens[t] for t in needed):
        report["results"] = execute(plan, transport or urllib_transport, tokens)
    return report
