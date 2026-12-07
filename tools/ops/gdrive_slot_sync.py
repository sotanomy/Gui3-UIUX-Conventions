#!/usr/bin/env python3
"""Zero-create in-place Google Drive releases/latest slot synchronization bridge.

Updates pre-allocated Google Drive file IDs strictly in place via HTTP PATCH
(REST `files.update` multipart upload) or `gdrive mutate update` + `rename`.
HTTP POST / file creation calls are explicitly forbidden and fail closed.

v0.14.0: four user-owned `releases/latest` slots (core zip, RELEASE-INFO.txt,
schema-catalog-index.json, SHA256SUMS.txt) are filled from one `--release-dir`,
and a `GDRIVE_SA_JSON` service account mints its own access token (the single
allowed POST goes to the OAuth token endpoint, never to Drive `/files`).
"""
import argparse
import base64
import json
import os
import re
import ssl
import stat
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

DEFAULT_LATEST_INFO_SLOT_ID = "1-YUKIE4nQnOXufhwVa9OIiOsv8YvvkUp"
DEFAULT_LATEST_ZIP_SLOT_ID = "1hHfHYD05zU2R9wvkrQ_Q0OLcPMpx0WLb"
DEFAULT_LATEST_CATALOG_SLOT_ID = "1XJNXHdBkQi_uQp8CzgdRMaMFOlwFdAJD"
DEFAULT_LATEST_SUMS_SLOT_ID = "1tdS6f03R0QfI2uiMAxeNmQ3Eo-NPUbi3"

# slot kind -> (pre-allocated Drive file ID, fixed `releases/latest` file name)
LATEST_SLOTS = {
    "zip": (DEFAULT_LATEST_ZIP_SLOT_ID, "github-multiagent.zip"),
    "info": (DEFAULT_LATEST_INFO_SLOT_ID, "RELEASE-INFO.txt"),
    "catalog": (DEFAULT_LATEST_CATALOG_SLOT_ID, "schema-catalog-index.json"),
    "sums": (DEFAULT_LATEST_SUMS_SLOT_ID, "SHA256SUMS.txt"),
}
# --------------------------------------------------------------------------------------------- GUI3 slot config
# `.github/gdrive-sync.json` holds the pre-allocated, user-owned GUI3 Drive slot URLs; IDs are extracted from them.
_DRIVE_ID = re.compile(r"/(?:file/d|folders|document/d)/([A-Za-z0-9_-]{10,128})")


def drive_id(value: str) -> str:
    """Return the Drive/Docs file ID in a share URL (or the value itself when it already is an ID)."""
    match = _DRIVE_ID.search(value or "")
    return match.group(1) if match else str(value)


def load_slot_config(path: "Path | None" = None) -> dict:
    cfg = Path(path) if path else Path(__file__).resolve().parents[2] / ".github/gdrive-sync.json"
    if not cfg.is_file():
        return {}
    return json.loads(cfg.read_text(encoding="utf-8"))


SLOT_CONFIG = load_slot_config()
ASSET_PREFIX = SLOT_CONFIG.get("asset_prefix", "github-multiagent")
CATALOG_PREFIX = SLOT_CONFIG.get("catalog_prefix", "schema-catalog-index")
if SLOT_CONFIG.get("latest"):
    _slots = SLOT_CONFIG["latest"]["slots"]
    LATEST_SLOTS = {kind: (drive_id(_slots[kind]["url"]), _slots[kind]["name"]) for kind in ("zip", "info", "catalog", "sums")}
    DEFAULT_LATEST_ZIP_SLOT_ID, DEFAULT_LATEST_INFO_SLOT_ID = LATEST_SLOTS["zip"][0], LATEST_SLOTS["info"][0]
    DEFAULT_LATEST_CATALOG_SLOT_ID, DEFAULT_LATEST_SUMS_SLOT_ID = LATEST_SLOTS["catalog"][0], LATEST_SLOTS["sums"][0]


OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token"
DRIVE_SCOPE = "https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/documents"  # v0.15.0: + Google Docs markers

SLOT_ID_PATTERN = re.compile(r"\A[A-Za-z0-9_-]{10,128}\Z")
DRIVE_UPLOAD_PATH_PATTERN = re.compile(r"\A/upload/drive/v3/files/[A-Za-z0-9_-]{10,128}\Z")
BOUNDARY_PATTERN = re.compile(r"\A[A-Za-z0-9_-]{8,70}\Z")
BEARER_HEADER_PATTERN = re.compile(r"(Bearer\s+)\S+", re.IGNORECASE)

DRIVE_UPLOAD_URL_TEMPLATE = (
    "https://www.googleapis.com/upload/drive/v3/files/{slot_id}"
    "?uploadType=multipart&supportsAllDrives=true"
)
# v0.14.1: the release auditor asks Drive to echo the stored checksum and size so every PATCH is verified.
VERIFY_FIELDS = "id,name,md5Checksum,size"
ALLOWED_MEDIA_TYPES = ("application/zip", "text/plain", "application/json")
MAX_HTTP_ERROR_BODY_BYTES = 4096
DEFAULT_CLI_TIMEOUT_SECONDS = 120


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Block HTTP redirects during Drive slot updates so requests never leave the pinned endpoint."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise RuntimeError(f"Unexpected HTTP redirect ({code}) blocked for Drive slot update.")


def _build_tls_no_redirect_opener():
    ssl_ctx = ssl.create_default_context()
    return urllib.request.build_opener(
        _NoRedirectHandler(),
        urllib.request.HTTPSHandler(context=ssl_ctx),
    ).open


def validate_slot_id(slot_id: str) -> str:
    """Validate that a Google Drive slot ID matches ^[A-Za-z0-9_-]{10,128}$ and has no leading '-'."""
    if not isinstance(slot_id, str) or slot_id.startswith("-") or not SLOT_ID_PATTERN.fullmatch(slot_id):
        raise ValueError(
            "Invalid Google Drive slot ID; expected 10-128 characters matching ^[A-Za-z0-9_-]{10,128}$ without leading '-'."
        )
    return slot_id


def sanitize_drive_filename(name: str) -> str:
    """Validate a single-segment Drive target filename without separators, leading '-', or control chars."""
    if not isinstance(name, str) or not name:
        raise ValueError("Target Drive filename must be a non-empty string.")
    if name.strip() != name:
        raise ValueError("Target Drive filename must not contain leading or trailing whitespace.")
    if name.startswith("-"):
        raise ValueError("Target Drive filename must not start with '-'.")
    if name in {".", ".."}:
        raise ValueError(f"Invalid target Drive filename: {name!r}")
    for ch in name:
        if ch in {"/", "\\"} or ord(ch) < 32 or ord(ch) == 127:
            raise ValueError("Target Drive filename must be a single segment without '/', '\\', or control characters.")
    return name


def validate_access_token(token: str) -> str:
    """Validate that an OAuth access token is printable ASCII with no whitespace or control characters."""
    if not isinstance(token, str) or not token:
        raise ValueError("Missing Google Drive access token (--access-token or GDRIVE_ACCESS_TOKEN).")
    for ch in token:
        code = ord(ch)
        if ch in {" ", "\t"} or code < 32 or code >= 127:
            raise ValueError(
                "Invalid Google Drive access token: must be printable ASCII without whitespace or control characters."
            )
    return token


def _system_temp_roots() -> set[Path]:
    raw_tmp = Path(tempfile.gettempdir())
    roots = {Path("/"), Path("/tmp"), Path("/var"), Path("/private"), raw_tmp}
    try:
        roots.add(raw_tmp.resolve())
    except OSError:
        pass
    return roots


def _check_parent_symlinks(candidate: Path) -> None:
    if candidate.is_absolute():
        temp_roots = _system_temp_roots()
        # Walk from the deepest ancestor upward until reaching a system/temp root.
        for parent in candidate.parents:
            if parent in temp_roots:
                break
            if parent.is_symlink():
                raise ValueError(f"Symlinked parent directory is rejected: {parent}")
    else:
        acc = Path(".")
        for part in candidate.parent.parts:
            if part in {"", "."}:
                continue
            acc = acc / part
            if acc.is_symlink():
                raise ValueError(f"Symlinked parent directory is rejected: {acc}")


def validate_local_asset(file_path: str | Path) -> Path:
    """Validate that local asset path exists, has no symlinked leaf/parent dirs, and is a regular file."""
    if isinstance(file_path, str) and not file_path.strip():
        raise ValueError("Asset file path must not be empty.")
    candidate = Path(file_path)
    _check_parent_symlinks(candidate)
    try:
        st = os.lstat(candidate)
    except OSError as exc:
        raise ValueError(f"Asset file is missing or unreadable: {candidate}") from exc
    if stat.S_ISLNK(st.st_mode) or candidate.is_symlink():
        raise ValueError(f"Symlinked asset files are rejected: {candidate}")
    if not stat.S_ISREG(st.st_mode):
        raise ValueError(f"Asset path must be a regular file: {candidate}")
    resolved = candidate.resolve()
    if not resolved.is_absolute() or not str(resolved).startswith("/"):
        raise ValueError(f"Resolved asset path must be absolute: {resolved}")
    return resolved


def _read_regular_file_nofollow(file_path: Path) -> bytes:
    """Open and read a regular local asset file without following symlinks (O_NOFOLLOW)."""
    flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0)
    try:
        fd = os.open(file_path, flags)
    except OSError as exc:
        raise ValueError(f"Unable to safely open asset file {file_path}: {exc}") from exc
    try:
        st = os.fstat(fd)
        if not stat.S_ISREG(st.st_mode):
            raise ValueError(f"Asset path is not a regular file: {file_path}")
        with os.fdopen(fd, "rb") as handle:
            fd = -1
            return handle.read()
    finally:
        if fd != -1:
            os.close(fd)


def infer_mime_type(file_path: Path) -> str:
    """Return application/zip for .zip, application/json for .json and text/plain for release-info/text assets."""
    if file_path.suffix.lower() == ".zip":
        return "application/zip"
    if file_path.suffix.lower() == ".json":
        return "application/json"
    return "text/plain"


def _assert_never_post(method: str, url: str) -> None:
    """Fail closed unless method is strictly 'PATCH' and url targets Drive files.update."""
    if isinstance(method, str) and method.strip().upper() == "POST":
        raise RuntimeError(
            f"Forbidden HTTP POST to Google Drive endpoint ({url}); "
            "gdrive_slot_sync allows strictly in-place PATCH updates (0 POST /files calls)."
        )
    if method != "PATCH":
        raise RuntimeError(f"Forbidden HTTP method {method!r} for {url}; strictly 'PATCH' is allowed.")

    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != "www.googleapis.com":
        raise RuntimeError(f"Forbidden Google Drive endpoint URL {url!r}: expected https://www.googleapis.com.")
    if parsed.username is not None or parsed.password is not None or parsed.fragment:
        raise RuntimeError(f"Forbidden Google Drive endpoint URL {url!r}: userinfo and fragments are disallowed.")
    if not DRIVE_UPLOAD_PATH_PATTERN.fullmatch(parsed.path):
        raise RuntimeError(f"Forbidden Google Drive endpoint URL {url!r}: invalid upload path.")
    slot_segment = parsed.path.rsplit("/", 1)[-1]
    if slot_segment.startswith("-"):
        raise RuntimeError(f"Forbidden Google Drive endpoint URL {url!r}: slot ID must not start with '-'.")
    query = urllib.parse.parse_qs(parsed.query, keep_blank_values=True)
    if query.get("fields") == [VERIFY_FIELDS]:
        query.pop("fields")
    if query != {"uploadType": ["multipart"], "supportsAllDrives": ["true"]}:
        raise RuntimeError(f"Forbidden Google Drive endpoint URL {url!r}: invalid query parameters.")


def _redact_secret(text: str, secret: str = "") -> str:
    redacted = BEARER_HEADER_PATTERN.sub(r"\1[REDACTED]", text)
    if secret:
        stripped = secret.strip()
        for candidate in dict.fromkeys((secret, stripped, repr(secret), repr(stripped))):
            if candidate and candidate not in {"''", '""'}:
                redacted = redacted.replace(candidate, "[REDACTED]")
    return redacted


def build_multipart_payload(
    *,
    target_name: str,
    payload: bytes,
    media_mime_type: str,
    boundary: str | None = None,
) -> tuple[bytes, str]:
    """Build RFC 2387 multipart/related payload for Drive files.update."""
    if media_mime_type not in ALLOWED_MEDIA_TYPES:
        raise ValueError(f"Unsupported media MIME type: {media_mime_type!r}")
    safe_name = sanitize_drive_filename(target_name)
    metadata_bytes = json.dumps({"name": safe_name}, separators=(",", ":")).encode("utf-8")

    if boundary is not None:
        if not isinstance(boundary, str) or not BOUNDARY_PATTERN.fullmatch(boundary):
            raise ValueError("Invalid multipart boundary; expected 8-70 characters matching ^[A-Za-z0-9_-]{8,70}$.")
        bound_bytes = boundary.encode("ascii")
        if bound_bytes in metadata_bytes or bound_bytes in payload:
            raise ValueError("Multipart boundary collides with metadata or payload bytes.")
        bound = boundary
    else:
        bound = f"gdrive-slot-sync-{uuid.uuid4().hex}"
        while bound.encode("ascii") in metadata_bytes or bound.encode("ascii") in payload:
            bound = f"gdrive-slot-sync-{uuid.uuid4().hex}"

    parts = [
        f"--{bound}\r\n".encode("ascii"),
        b"Content-Type: application/json; charset=UTF-8\r\n\r\n",
        metadata_bytes,
        b"\r\n",
        f"--{bound}\r\n".encode("ascii"),
        f"Content-Type: {media_mime_type}\r\n\r\n".encode("ascii"),
        payload,
        b"\r\n",
        f"--{bound}--\r\n".encode("ascii"),
    ]
    return b"".join(parts), f"multipart/related; boundary={bound}"


def resolve_access_token(explicit_token: str | None = None, *, service_account_json: str | None = None,
                         urlopen=None, signer=None) -> str:
    """Resolve and strictly validate a Drive OAuth access token without exposing its value.

    Order: explicit token, `GDRIVE_ACCESS_TOKEN`, then a token minted from the `GDRIVE_SA_JSON` service account."""
    raw = explicit_token if explicit_token is not None else os.environ.get("GDRIVE_ACCESS_TOKEN", "")
    if not raw:
        sa_raw = service_account_json if service_account_json is not None else os.environ.get("GDRIVE_SA_JSON", "")
        if sa_raw.strip():
            return service_account_access_token(sa_raw, urlopen=urlopen, signer=signer)
    return validate_access_token(raw)


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def load_service_account(raw: str) -> dict:
    """Parse GDRIVE_SA_JSON (inline JSON or a path to the key file) and check the fields a JWT grant needs."""
    text = raw.strip()
    if not text.startswith("{"):
        text = Path(text).read_text(encoding="utf-8")
    try:
        info = json.loads(text)
    except json.JSONDecodeError:
        raise ValueError("GDRIVE_SA_JSON is not valid service-account JSON.") from None
    if not isinstance(info, dict) or info.get("type") != "service_account":
        raise ValueError("GDRIVE_SA_JSON must be a Google service-account key (type: service_account).")
    for key in ("client_email", "private_key"):
        if not isinstance(info.get(key), str) or not info[key]:
            raise ValueError(f"GDRIVE_SA_JSON is missing {key}.")
    if info.get("token_uri", OAUTH_TOKEN_URL) != OAUTH_TOKEN_URL:
        raise ValueError(f"GDRIVE_SA_JSON token_uri must be {OAUTH_TOKEN_URL}.")
    return info


def build_service_account_assertion(info: dict, *, now: int | None = None, signer=None) -> str:
    """RS256 JWT bearer assertion for the Drive + Docs scopes (RFC 7523); signs with `openssl` unless a signer is given."""
    issued = int(time.time() if now is None else now)
    header = _b64url(json.dumps({"alg": "RS256", "typ": "JWT"}, separators=(",", ":")).encode("utf-8"))
    claims = _b64url(json.dumps({"iss": info["client_email"], "scope": DRIVE_SCOPE, "aud": OAUTH_TOKEN_URL,
                                 "iat": issued, "exp": issued + 3600}, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header}.{claims}".encode("ascii")
    signature = (signer or _openssl_rs256_sign)(signing_input, info["private_key"])
    return f"{header}.{claims}.{_b64url(signature)}"


def _openssl_rs256_sign(data: bytes, private_key_pem: str) -> bytes:
    fd, key_path = tempfile.mkstemp(prefix="gdrive-sa-", suffix=".pem")
    try:
        os.fchmod(fd, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(private_key_pem)
        proc = subprocess.run(["openssl", "dgst", "-sha256", "-sign", key_path], input=data,
                              capture_output=True, check=False, timeout=30)
    finally:
        try:
            os.unlink(key_path)
        except OSError:
            pass
    if proc.returncode != 0 or not proc.stdout:
        raise RuntimeError("openssl could not sign the service-account assertion.")
    return proc.stdout


def service_account_access_token(raw: str, *, urlopen=None, signer=None, now: int | None = None,
                                 timeout: float = 30.0) -> str:
    """Exchange a GDRIVE_SA_JSON service-account assertion for a short-lived Drive access token."""
    info = load_service_account(raw)
    assertion = build_service_account_assertion(info, now=now, signer=signer)
    body = urllib.parse.urlencode({"grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
                                   "assertion": assertion}).encode("ascii")
    request = urllib.request.Request(OAUTH_TOKEN_URL, data=body, method="POST",
                                     headers={"Content-Type": "application/x-www-form-urlencoded"})
    if request.full_url != OAUTH_TOKEN_URL or request.get_method() != "POST":
        raise RuntimeError("Service-account token exchange may only POST to the OAuth token endpoint.")
    opener = urlopen or _build_tls_no_redirect_opener()
    try:
        with opener(request, timeout=timeout) as response:
            payload = json.loads(response.read().decode("utf-8", errors="replace") or "{}")
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"Service-account token exchange failed (HTTP {exc.code}).") from None
    except (urllib.error.URLError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"Service-account token exchange failed: {_redact_secret(str(exc), assertion)}") from None
    token = payload.get("access_token") if isinstance(payload, dict) else None
    if not isinstance(token, str):
        raise RuntimeError("Service-account token exchange returned no access_token.")
    return validate_access_token(token)


def release_dir_assets(release_dir: str | Path) -> dict[str, Path]:
    """Pick the four `releases/latest` assets out of a `tools/build` output directory."""
    root = Path(release_dir)
    if not root.is_dir():
        raise ValueError(f"--release-dir {root} is not a directory.")
    patterns = {"zip": f"{ASSET_PREFIX}-*.zip", "info": f"{ASSET_PREFIX}-*.RELEASE-INFO.txt",
                "catalog": f"{CATALOG_PREFIX}-*.json", "sums": "SHA256SUMS*.txt"}
    found = {}
    for kind, pattern in patterns.items():
        matches = sorted(p for p in root.glob(pattern) if p.is_file())
        if kind == "info" and not matches:
            matches = sorted(p for p in root.glob("*RELEASE-INFO*.txt") if p.is_file())
        if len(matches) > 1:
            raise ValueError(f"--release-dir holds several {kind} assets: {[m.name for m in matches]}.")
        if matches:
            found[kind] = matches[0]
    if not found:
        raise ValueError(f"--release-dir {root} holds none of the four releases/latest assets.")
    return found


def build_slot_url(slot_id: str, *, verify_fields: bool = False) -> str:
    validated = validate_slot_id(slot_id)
    url = DRIVE_UPLOAD_URL_TEMPLATE.format(slot_id=validated)
    return url + "&fields=" + urllib.parse.quote(VERIFY_FIELDS, safe=",") if verify_fields else url


def _assert_safe_cli_command(cmd: list[str]) -> None:
    if not isinstance(cmd, list) or len(cmd) != 5:
        raise RuntimeError(
            f"Forbidden gdrive CLI invocation {cmd!r}; expected exact 5-element command."
        )
    if cmd[0] != "gdrive" or cmd[1] != "mutate" or cmd[2] not in {"update", "rename"}:
        raise RuntimeError(
            f"Forbidden gdrive CLI invocation {cmd!r}; only 'gdrive mutate update' and 'gdrive mutate rename' are allowed."
        )
    try:
        validate_slot_id(cmd[3])
        arg = cmd[4]
        if not isinstance(arg, str) or not arg:
            raise ValueError(f"Forbidden gdrive CLI argument {arg!r}.")
        if cmd[2] == "update":
            if not arg.startswith("/") or any(ord(ch) < 32 or ord(ch) == 127 for ch in arg):
                raise ValueError(f"Forbidden gdrive mutate update path {arg!r}; expected absolute path.")
        else:
            sanitize_drive_filename(arg)
    except ValueError as exc:
        raise RuntimeError(f"Forbidden gdrive CLI invocation {cmd!r}: {exc}") from exc


def sync_slot_rest(
    *,
    slot_id: str,
    file_path: Path,
    target_name: str,
    media_mime_type: str,
    access_token: str,
    urlopen=None,
    timeout: float = 60.0,
    verify_fields: bool = False,
) -> dict:
    """Update a pre-allocated Google Drive slot in place via strictly PATCH multipart upload.

    With `verify_fields` Drive echoes `md5Checksum` and `size`, returned as `drive_md5` / `drive_size`."""
    validate_access_token(access_token)
    validated_id = validate_slot_id(slot_id)
    validated_path = validate_local_asset(file_path)
    safe_name = sanitize_drive_filename(target_name)
    url = build_slot_url(validated_id, verify_fields=verify_fields)
    method = "PATCH"
    _assert_never_post(method, url)

    raw_bytes = _read_regular_file_nofollow(validated_path)
    body, content_type = build_multipart_payload(
        target_name=safe_name,
        payload=raw_bytes,
        media_mime_type=media_mime_type,
    )
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": content_type,
        "Content-Length": str(len(body)),
    }
    request = urllib.request.Request(url, data=body, headers=headers, method=method)
    _assert_never_post(request.get_method(), request.full_url)
    opener = urlopen or _build_tls_no_redirect_opener()

    try:
        with opener(request, timeout=timeout) as response:
            status = getattr(response, "status", None)
            if status is None and hasattr(response, "getcode"):
                status = response.getcode()
            resp_raw = response.read().decode("utf-8", errors="replace")
            try:
                resp_json = json.loads(resp_raw) if resp_raw.strip() else {}
                if not isinstance(resp_json, dict):
                    resp_json = {}
            except json.JSONDecodeError:
                resp_json = {}
    except urllib.error.HTTPError as exc:
        err_body = ""
        try:
            with exc:
                err_body = exc.read(MAX_HTTP_ERROR_BODY_BYTES).decode("utf-8", errors="replace")
        except Exception:
            err_body = ""
        safe_detail = _redact_secret(f"HTTP {exc.code}: {err_body}".strip(), access_token)
        raise RuntimeError(f"Drive REST PATCH failed for slot {validated_id} ({safe_detail})") from None
    except urllib.error.URLError as exc:
        safe_reason = _redact_secret(str(exc.reason), access_token)
        raise RuntimeError(f"Drive REST PATCH connection error for slot {validated_id}: {safe_reason}") from None
    except Exception as exc:
        safe_err = _redact_secret(str(exc), access_token)
        raise RuntimeError(f"Drive REST PATCH failed for slot {validated_id}: {safe_err}") from None

    return {
        "slot_id": validated_id,
        "file": str(validated_path),
        "target_name": safe_name,
        "mime_type": media_mime_type,
        "size_bytes": len(raw_bytes),
        "method": method,
        "url": url,
        "status": status or 200,
        "drive_file_id": resp_json.get("id", validated_id),
        "drive_file_name": resp_json.get("name", safe_name),
        "drive_md5": resp_json.get("md5Checksum"),
        "drive_size": resp_json.get("size"),
    }


def sync_slot_cli(
    *,
    slot_id: str,
    file_path: Path,
    target_name: str,
    media_mime_type: str,
    runner=None,
    timeout: float = DEFAULT_CLI_TIMEOUT_SECONDS,
) -> dict:
    """Update a pre-allocated Google Drive slot in place via `gdrive mutate update` + `rename`."""
    exec_runner = runner or subprocess.run
    validated_id = validate_slot_id(slot_id)
    validated_path = validate_local_asset(file_path)
    safe_name = sanitize_drive_filename(target_name)
    size_bytes = validated_path.stat().st_size

    update_cmd = ["gdrive", "mutate", "update", validated_id, str(validated_path)]
    rename_cmd = ["gdrive", "mutate", "rename", validated_id, safe_name]
    for cmd in (update_cmd, rename_cmd):
        _assert_safe_cli_command(cmd)
        exec_runner(cmd, check=True, capture_output=True, text=True, timeout=timeout)

    return {
        "slot_id": validated_id,
        "file": str(validated_path),
        "target_name": safe_name,
        "mime_type": media_mime_type,
        "size_bytes": size_bytes,
        "method": "update+rename",
        "commands": [update_cmd, rename_cmd],
    }


def plan_operations(
    *,
    zip_path: Path | None = None,
    zip_slot_id: str = DEFAULT_LATEST_ZIP_SLOT_ID,
    zip_name: str | None = None,
    info_path: Path | None = None,
    info_slot_id: str = DEFAULT_LATEST_INFO_SLOT_ID,
    info_name: str | None = None,
    slot_id: str | None = None,
    file_path: Path | None = None,
    target_name: str | None = None,
    transport: str = "rest",
    catalog_path: Path | None = None,
    catalog_slot_id: str = DEFAULT_LATEST_CATALOG_SLOT_ID,
    catalog_name: str | None = None,
    sums_path: Path | None = None,
    sums_slot_id: str = DEFAULT_LATEST_SUMS_SLOT_ID,
    sums_name: str | None = None,
) -> list[dict]:
    """Validate all requested slot operations and construct zero-create operation plans."""
    specs: list[tuple[str, str, Path, str | None]] = []
    if zip_path is not None:
        specs.append(("zip", zip_slot_id, zip_path, zip_name))
    if info_path is not None:
        specs.append(("info", info_slot_id, info_path, info_name))
    if catalog_path is not None:
        specs.append(("catalog", catalog_slot_id, catalog_path, catalog_name))
    if sums_path is not None:
        specs.append(("sums", sums_slot_id, sums_path, sums_name))
    if slot_id is not None or file_path is not None:
        if slot_id is None or file_path is None:
            raise ValueError("--slot-id and --file must be provided together.")
        specs.append(("custom", slot_id, file_path, target_name))
    if not specs:
        raise ValueError("Specify at least one target asset (--release-dir, --zip, --info, --catalog, --sums, "
                         "or --slot-id with --file).")

    planned: list[dict] = []
    seen_slots: set[str] = set()
    for kind, raw_slot_id, raw_file, raw_name in specs:
        validated_id = validate_slot_id(raw_slot_id)
        if validated_id in seen_slots:
            raise ValueError(f"Duplicate Drive slot ID {validated_id!r}; each asset must target a distinct slot.")
        seen_slots.add(validated_id)

        validated_file = validate_local_asset(raw_file)
        safe_name = sanitize_drive_filename(raw_name if raw_name is not None else validated_file.name)
        mime_type = infer_mime_type(validated_file)
        size_bytes = validated_file.stat().st_size
        url = build_slot_url(validated_id)
        if transport == "rest":
            _assert_never_post("PATCH", url)
            op = {
                "slot_kind": kind,
                "slot_id": validated_id,
                "file": str(validated_file),
                "target_name": safe_name,
                "mime_type": mime_type,
                "size_bytes": size_bytes,
                "method": "PATCH",
                "url": url,
            }
        elif transport == "cli":
            update_cmd = ["gdrive", "mutate", "update", validated_id, str(validated_file)]
            rename_cmd = ["gdrive", "mutate", "rename", validated_id, safe_name]
            _assert_safe_cli_command(update_cmd)
            _assert_safe_cli_command(rename_cmd)
            op = {
                "slot_kind": kind,
                "slot_id": validated_id,
                "file": str(validated_file),
                "target_name": safe_name,
                "mime_type": mime_type,
                "size_bytes": size_bytes,
                "method": "update+rename",
                "commands": [update_cmd, rename_cmd],
            }
        else:
            raise ValueError(f"Unsupported transport: {transport!r}")
        planned.append(op)
    return planned


def run_sync(
    *,
    zip_path: Path | None = None,
    zip_slot_id: str = DEFAULT_LATEST_ZIP_SLOT_ID,
    zip_name: str | None = None,
    info_path: Path | None = None,
    info_slot_id: str = DEFAULT_LATEST_INFO_SLOT_ID,
    info_name: str | None = None,
    slot_id: str | None = None,
    file_path: Path | None = None,
    target_name: str | None = None,
    transport: str = "rest",
    access_token: str | None = None,
    dry_run: bool = False,
    urlopen=None,
    runner=None,
    catalog_path: Path | None = None,
    catalog_slot_id: str = DEFAULT_LATEST_CATALOG_SLOT_ID,
    catalog_name: str | None = None,
    sums_path: Path | None = None,
    sums_slot_id: str = DEFAULT_LATEST_SUMS_SLOT_ID,
    sums_name: str | None = None,
    service_account_json: str | None = None,
    signer=None,
) -> dict:
    """Validate and execute (or dry-run) zero-create in-place Google Drive slot updates."""
    planned = plan_operations(
        catalog_path=catalog_path,
        catalog_slot_id=catalog_slot_id,
        catalog_name=catalog_name,
        sums_path=sums_path,
        sums_slot_id=sums_slot_id,
        sums_name=sums_name,
        zip_path=zip_path,
        zip_slot_id=zip_slot_id,
        zip_name=zip_name,
        info_path=info_path,
        info_slot_id=info_slot_id,
        info_name=info_name,
        slot_id=slot_id,
        file_path=file_path,
        target_name=target_name,
        transport=transport,
    )
    if dry_run:
        return {
            "ok": True,
            "dry_run": True,
            "transport": transport,
            "post_calls": 0,
            "operations": planned,
        }

    executed: list[dict] = []
    if transport == "rest":
        token = resolve_access_token(access_token, service_account_json=service_account_json, urlopen=urlopen,
                                     signer=signer)
        for op in planned:
            res = sync_slot_rest(
                slot_id=op["slot_id"],
                file_path=Path(op["file"]),
                target_name=op["target_name"],
                media_mime_type=op["mime_type"],
                access_token=token,
                urlopen=urlopen,
            )
            res["slot_kind"] = op["slot_kind"]
            executed.append(res)
    elif transport == "cli":
        for op in planned:
            res = sync_slot_cli(
                slot_id=op["slot_id"],
                file_path=Path(op["file"]),
                target_name=op["target_name"],
                media_mime_type=op["mime_type"],
                runner=runner,
            )
            res["slot_kind"] = op["slot_kind"]
            executed.append(res)
    else:
        raise ValueError(f"Unsupported transport: {transport!r}")

    return {
        "ok": True,
        "dry_run": False,
        "transport": transport,
        "post_calls": 0,
        "operations": executed,
    }


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip", dest="zip_path", type=Path, default=None,
                        help="Path to release ZIP asset to sync in place.")
    parser.add_argument("--zip-slot-id", default=DEFAULT_LATEST_ZIP_SLOT_ID,
                        help="Pre-allocated Drive slot ID for latest release ZIP.")
    parser.add_argument("--zip-name", default=None,
                        help="Target Drive filename for ZIP slot (defaults to local basename).")
    parser.add_argument("--info", dest="info_path", type=Path, default=None,
                        help="Path to RELEASE-INFO.txt asset to sync in place.")
    parser.add_argument("--info-slot-id", default=DEFAULT_LATEST_INFO_SLOT_ID,
                        help="Pre-allocated Drive slot ID for latest RELEASE-INFO.txt.")
    parser.add_argument("--info-name", default=None,
                        help="Target Drive filename for RELEASE-INFO slot (defaults to local basename).")
    parser.add_argument("--catalog", dest="catalog_path", type=Path, default=None,
                        help="Path to schema-catalog-index JSON asset to sync in place.")
    parser.add_argument("--catalog-slot-id", default=DEFAULT_LATEST_CATALOG_SLOT_ID,
                        help="Pre-allocated Drive slot ID for latest schema-catalog-index.json.")
    parser.add_argument("--catalog-name", default=None, help="Target Drive filename for the catalog slot.")
    parser.add_argument("--sums", dest="sums_path", type=Path, default=None,
                        help="Path to SHA256SUMS.txt asset to sync in place.")
    parser.add_argument("--sums-slot-id", default=DEFAULT_LATEST_SUMS_SLOT_ID,
                        help="Pre-allocated Drive slot ID for latest SHA256SUMS.txt.")
    parser.add_argument("--sums-name", default=None, help="Target Drive filename for the SHA256SUMS slot.")
    parser.add_argument("--release-dir", type=Path, default=None,
                        help="tools/build output dir: fill all four releases/latest slots with their fixed names.")
    parser.add_argument("--slot-id", default=None, help="Custom pre-allocated Drive slot ID.")
    parser.add_argument("--file", dest="file_path", type=Path, default=None,
                        help="Custom local asset path to pair with --slot-id.")
    parser.add_argument("--name", dest="target_name", default=None,
                        help="Custom target Drive filename to pair with --slot-id/--file.")
    parser.add_argument("--transport", choices=("rest", "cli"), default="rest",
                        help="Transport adapter: REST multipart PATCH or gdrive mutate CLI.")
    parser.add_argument("--access-token", default=None,
                        help="Google Drive OAuth access token (falls back to GDRIVE_ACCESS_TOKEN, then GDRIVE_SA_JSON).")
    parser.add_argument("--dry-run", action="store_true",
                        help="Validate slots/files and print planned PATCH/CLI operations without mutating.")
    parser.add_argument("--audit", action="store_true",
                        help="With --release-dir: delegate to tools/ops/release_audit_and_sync.py and print its 4-state "
                             "gdrive_4slot_sync record (WRITTEN, SKIPPED_MISSING_SECRET or FAILED, MD5 + size verified).")
    return parser


def run_audited_release_dir(release_dir, *, dry_run: bool = False, env=None) -> dict:
    """v0.14.1: the audited 4-slot path lives in release_audit_and_sync.py; this bridge only delegates to it."""
    import importlib.util
    here = Path(__file__).resolve().parent
    spec = importlib.util.spec_from_file_location("_gh_multiagent_release_audit", here / "release_audit_and_sync.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.gdrive_4slot_sync(release_dir, env=env, dry_run=dry_run)


def main(argv=None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.audit:
        if args.release_dir is None:
            print("gdrive_slot_sync: --audit needs --release-dir.", file=sys.stderr)
            return 2
        rec = run_audited_release_dir(args.release_dir, dry_run=args.dry_run)
        if rec["status"] == "SKIPPED_MISSING_SECRET":
            print(f"::warning title=SKIPPED_MISSING_SECRET::gdrive_4slot_sync: {rec['summary']}")
        print(json.dumps(rec))
        return 1 if rec["status"] == "FAILED" else 0
    try:
        if args.release_dir is not None:
            for kind, asset in release_dir_assets(args.release_dir).items():
                if getattr(args, f"{kind}_path") is None:
                    setattr(args, f"{kind}_path", asset)
                    if getattr(args, f"{kind}_name") is None:
                        setattr(args, f"{kind}_name", LATEST_SLOTS[kind][1])
        summary = run_sync(
            catalog_path=args.catalog_path,
            catalog_slot_id=args.catalog_slot_id,
            catalog_name=args.catalog_name,
            sums_path=args.sums_path,
            sums_slot_id=args.sums_slot_id,
            sums_name=args.sums_name,
            zip_path=args.zip_path,
            zip_slot_id=args.zip_slot_id,
            zip_name=args.zip_name,
            info_path=args.info_path,
            info_slot_id=args.info_slot_id,
            info_name=args.info_name,
            slot_id=args.slot_id,
            file_path=args.file_path,
            target_name=args.target_name,
            transport=args.transport,
            access_token=args.access_token,
            dry_run=args.dry_run,
        )
    except (ValueError, RuntimeError, OSError, subprocess.SubprocessError) as exc:
        detail = str(exc)
        for secret in (
            (args.access_token or "").strip(),
            os.environ.get("GDRIVE_ACCESS_TOKEN", "").strip(),
            args.access_token or "",
            os.environ.get("GDRIVE_ACCESS_TOKEN", ""),
        ):
            detail = _redact_secret(detail, secret)
        print(f"gdrive_slot_sync: {detail}", file=sys.stderr)
        return 1
    print(json.dumps(summary))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
