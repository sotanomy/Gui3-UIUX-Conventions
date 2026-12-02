"""Executor 03 independent route check for package-routes.r5.json (does not reuse verify-package-routes.py).
Usage: python3 -I check-routes.py <routes.json> <r5-repo> <dev-dir keyed by Drive file id> [--runner-rev REV] [--out report.json]
Exit 0 = all checks pass; 1 = any check fails; 2 = usage."""
import gzip, hashlib, io, json, os, subprocess, sys, tarfile

args = sys.argv[1:]
if len(args) < 3: print(__doc__); sys.exit(2)
routes_path, repo, dev = args[:3]
opt = dict(zip(args[3::2], args[4::2]))
runner_rev = opt.get("--runner-rev")
checks = []
def check(cid, ok, detail=""):
    checks.append(dict(id=cid, ok=bool(ok), detail=detail))
def sha(b): return hashlib.sha256(b).hexdigest()
env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
env.update(GIT_CONFIG_GLOBAL="/dev/null", GIT_CONFIG_NOSYSTEM="1", GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="none")
def git(*a, binary=False):
    p = subprocess.run(["git", "--no-replace-objects", "-C", repo, *a], capture_output=True, env=env)
    return (p.stdout if binary else p.stdout.decode().strip()) if p.returncode == 0 else None

raw = open(routes_path, "rb").read()
routes = json.loads(raw)
check("manifest.sha256", sha(raw) == "4937f4fd95bcbf79863003fc65fc8c1d28be21815d5b69812fec116e6d613772", sha(raw))
rp = routes["repository"]
check("r5.tag->commit", git("rev-parse", rp["tag"] + "^{commit}") == rp["commit"], rp["commit"])
check("r5.tree", git("rev-parse", rp["commit"] + "^{tree}") == rp["tree"], rp["tree"])
catraw = git("cat-file", "blob", f'{rp["commit"]}:{rp["catalogPath"]}', binary=True) or b""
check("r5.catalog.sha256", sha(catraw) == rp["catalogSha256"], sha(catraw))
cat = json.loads(catraw) if catraw else {"packages": [], "compatibility": [], "held": []}
catpk = {p["name"]: p for p in cat["packages"]}

pk = routes["packages"]
check("routes.count==13", len(pk) == 13, str(len(pk)))
check("routes.names==r5.selected", sorted(p["name"] for p in pk) == sorted(catpk), "")
ids = [p[k]["devFileId"] for p in pk for k in ("installer", "atlas")]
check("routes.devFileIds.unique", len(ids) == len(set(ids)), f"{len(set(ids))}/{len(ids)}")
digests = [p[k]["sha256"] for p in pk for k in ("installer", "atlas")]
check("routes.digests.unique", len(digests) == len(set(digests)), "")

def read_dev(fid):
    p = os.path.join(dev, fid)
    return open(p, "rb").read() if os.path.isfile(p) else None
def tgz_pkg(b):
    with tarfile.open(fileobj=io.BytesIO(b), mode="r:gz") as t:
        return json.load(t.extractfile("package/package.json"))
pkgjson = {}
for p in pk:
    n = p["name"]; c = catpk.get(n, {})
    check(f"{n}.r5.version", c.get("version") == p["version"], f'{c.get("version")} vs {p["version"]}')
    check(f"{n}.r5.selection", c.get("status") == p["selection"], f'{c.get("status")} vs {p["selection"]}')
    check(f"{n}.r5.formalPin", c.get("approvedPin") == p["formalPin"], f'{c.get("approvedPin")} vs {p["formalPin"]}')
    check(f"{n}.r5.installerSha", c.get("packageSha256") == p["installer"]["sha256"], "")
    check(f"{n}.zipMember.dir", p["installer"]["zipMember"].startswith(c.get("directory", "?") + "/") and p["atlas"]["zipMember"].startswith(c.get("directory", "?") + "/"), c.get("directory"))
    for kind in ("installer", "atlas"):
        r = p[kind]; b = read_dev(r["devFileId"])
        check(f"{n}.{kind}.present", b is not None, r["devFileId"])
        if b is None: continue
        check(f"{n}.{kind}.bytes", len(b) == r["bytes"], f'{len(b)} vs {r["bytes"]}')
        check(f"{n}.{kind}.sha256", sha(b) == r["sha256"], sha(b))
        if kind == "installer":
            try:
                j = tgz_pkg(b); pkgjson[n] = j
                check(f"{n}.installer.npmIdentity", (j.get("name"), j.get("version")) == (n, p["version"]), f'{j.get("name")}@{j.get("version")}')
            except Exception as e:
                check(f"{n}.installer.npmIdentity", False, repr(e))
        if runner_rev:  # third source: the bytes 02 committed in its runner fixtures
            base = "tools/gui3-conventions-coverage/fixtures/browser/"
            gb = git("cat-file", "blob", f"{runner_rev}:{base}tarballs/{r['devFilename']}", binary=True) if kind == "installer" else None
            if kind == "atlas":
                gz = git("cat-file", "blob", f"{runner_rev}:{base}atlases/{r['devFilename']}.gz", binary=True)
                gb = gzip.decompress(gz) if gz else None
            if gb is not None:
                check(f"{n}.{kind}.runnerFixtureBytes", sha(gb) == r["sha256"] and len(gb) == r["bytes"], sha(gb))

# Bridge: separate npm identity, registered under Charts as release parent
br, ch = pkgjson.get("@gui3/echarts-offline-bridge", {}), pkgjson.get("@gui3/charts", {})
check("bridge.npmName.separate", br.get("name") == "@gui3/echarts-offline-bridge" and br.get("name") != ch.get("name"), f'{br.get("name")} / {ch.get("name")}')
brr = next(p for p in pk if p["name"] == "@gui3/echarts-offline-bridge"); chr_ = next(p for p in pk if p["name"] == "@gui3/charts")
check("bridge.artifacts.distinctFromCharts", brr["installer"]["sha256"] != chr_["installer"]["sha256"] and brr["atlas"]["sha256"] != chr_["atlas"]["sha256"], "")
cp = routes["companionPlacement"]
check("bridge.companion.parent==charts", cp["package"] == "@gui3/echarts-offline-bridge" and cp["registeredReleaseParent"] == "@gui3/charts" and cp["matchingDirectCompanionFolders"] == 1, json.dumps(cp))
check("bridge.ownFolder!=charts", brr["installer"]["devFolderId"] != chr_["installer"]["devFolderId"], "")

# Containers alpha.3: compatibility/host-only, never a selected route
comp = routes["compatibility"]; a3 = [c for c in comp if c["name"] == "@gui3/containers" and c["version"] == "0.1.0-alpha.3"]
check("containers.alpha3.compatOnly", len(a3) == 1 and not any(p["name"] == "@gui3/containers" and p["version"] == "0.1.0-alpha.3" for p in pk), "")
check("containers.alpha3.noDevRoute", len(a3) == 1 and "devFileId" not in json.dumps(a3[0]) and a3[0]["zipMember"].startswith("compatibility/"), "")
rc = [c for c in cat.get("compatibility", []) if c["name"] == "@gui3/containers"]
check("containers.alpha3.r5", len(rc) == 1 and rc[0]["version"] == "0.1.0-alpha.3" and rc[0]["sha256"] == a3[0]["sha256"] and rc[0]["usedBy"] == a3[0]["usedBy"], "")
check("containers.selected==alpha5", any(p["name"] == "@gui3/containers" and p["version"] == "0.1.0-alpha.5" for p in pk), "")
for host in a3[0]["usedBy"] if a3 else []:
    peers = {**pkgjson.get(host, {}).get("peerDependencies", {}), **pkgjson.get(host, {}).get("dependencies", {})}
    check(f"containers.alpha3.peerOf.{host}", "0.1.0-alpha.3" in str(peers.get("@gui3/containers", "")), str(peers.get("@gui3/containers")))
if runner_rev and a3:
    gb = git("cat-file", "blob", f"{runner_rev}:tools/gui3-conventions-coverage/fixtures/browser/tarballs/gui3-containers-0.1.0-alpha.3.tgz", binary=True)
    if gb:
        check("containers.alpha3.runnerFixtureBytes", sha(gb) == a3[0]["sha256"] and len(gb) == a3[0]["bytes"], sha(gb))
        j = tgz_pkg(gb); check("containers.alpha3.npmIdentity", (j["name"], j["version"]) == ("@gui3/containers", "0.1.0-alpha.3"), "")

# N12 held: no route, recorded as held in routes and r5
held = routes["held"]
check("N12.held", any(h["node"] == "N12" and h["name"] == "@gui3/patterns" for h in held) and not any(p["name"] == "@gui3/patterns" for p in pk), "")
check("N12.held.r5", any(h.get("node") == "N12" and h["name"] == "@gui3/patterns" and h["version"] == held[0]["version"] for h in cat.get("held", [])) and "@gui3/patterns" not in catpk, "")

fails = [c for c in checks if not c["ok"]]
rep = dict(exit=1 if fails else 0, checks=len(checks), passed=len(checks) - len(fails), failed=[f"{c['id']}: {c['detail']}" for c in fails])
if "--out" in opt: json.dump(dict(rep, all=checks), open(opt["--out"], "w"), indent=1)
print(json.dumps(rep, indent=1))
sys.exit(rep["exit"])
