#!/usr/bin/env bash
# Executor 03 independent fixtures for the 0014 intake verifier review.
# Builds simulated stacks from the REAL 0013 Git objects (r5, 01 v1.0.0/v1.1.0, 02 runner).
# Every commit made here is a LOCAL SIMULATION, not an owner deliverable.
# Usage: build-fixtures.sh <real-repo> <real-manifest-dir> <out-dir (must not exist)>
set -euo pipefail
REAL=$1; MAN=$2; F=$3
[ -e "$F" ] && { echo "refusing: $F exists" >&2; exit 2; }
mkdir -p "$F/manifests"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 LC_ALL=C
export GIT_AUTHOR_NAME='Fixture 03' GIT_AUTHOR_EMAIL='fixture-03@example.invalid'
export GIT_COMMITTER_NAME='Fixture 03' GIT_COMMITTER_EMAIL='fixture-03@example.invalid'
export GIT_AUTHOR_DATE='2026-12-02T00:00:00Z' GIT_COMMITTER_DATE='2026-12-02T00:00:00Z'
CAT=tools/gui3-conventions-coverage/catalog
IDX=$CAT/index.json
C11=a39a7a6561cba074f4f510c468a856d6ecd0b3e0; T11=cd2a7bc5473b827d21be26988c7c2b947c599d46
C10=0631330d757de420f1b406b37d705339e4c2d2d3; T10=cf3b4b0e647e9491ee7d2c4a576f5dab674cdf62
RUN=c7140d0b512d9b12865852d7520783072ad8a027; RUNT=a4639b7a4cc07c5eaa5884a8533c354db2e8e571
M01=b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958; M10=6c13c8b9c25c0acb5dcb12fcde4bead5930ff7ae1a1e0f6c99afc36db8dffb5a
I11=8617c8ceffca7fa2c0c52461d57ba80937cdede738e523d35dfcac2a0ce22751; I10=42ab6d7629a9a08b5e527696ded3cac2c26b14feb96521354f9b67e627f54790

# --- sim-repo: full copy of the real objects plus simulated commits
cp -a "$REAL" "$F/sim-repo"
g(){ git -C "$F/sim-repo" -c commit.gpgsign=false "$@"; }
g checkout -q --detach "$C11"
g cherry-pick --allow-empty -x "$RUN" >/dev/null           # SIM-MATCH: 02 runner diff replayed on v1.1.0
XM=$(g rev-parse HEAD); g tag sim-match
# SIM-SUBIDX: runner on v1.1.0 but tested tree carries the v1.0.0 index bytes
g show "$C10:$IDX" > "$F/sim-repo/$IDX"; g add "$IDX"; g commit -q --amend --no-edit
XS=$(g rev-parse HEAD); g tag sim-subidx
# GAP-1: intervening commit edits a catalog file other than index.json, runner on top
g checkout -q --detach "$C11"
printf ' ' >> "$F/sim-repo/$CAT/rules.json"; g add "$CAT/rules.json"; g commit -q -m 'SIM: edit catalog rules.json (not index)'
Y=$(g rev-parse HEAD)
g cherry-pick --allow-empty -x "$RUN" >/dev/null; X1=$(g rev-parse HEAD); g tag gap-intervening
# GAP-2: runner commit itself edits a 01-owned catalog file, first parent is v1.1.0
g checkout -q --detach "$XM"
printf ' ' >> "$F/sim-repo/$CAT/rules.json"; g add "$CAT/rules.json"; g commit -q --amend --no-edit
X2=$(g rev-parse HEAD); g tag gap-samecommit
g checkout -q --detach "$C11"
tree(){ g rev-parse "$1^{tree}"; }

# --- manifests (raw byte substitution on the ORIGINAL 02 bytes; 01 bytes untouched unless stated)
cp "$MAN/owner1.json" "$F/manifests/owner1.orig.json"
cp "$MAN/owner2.json" "$F/manifests/owner2.orig.json"
mk02(){ # out parent parentTree commit tree
  sed -e "s/$C10/$2/g" -e "s/$T10/$3/g" -e "s/$RUN/$4/g" -e "s/$RUNT/$5/g" -e "s/$M10/$M01/g" -e "s/$I10/$I11/g" \
    "$MAN/owner2.json" > "$F/manifests/$1"
}
# NB: catalogCommit/catalogTree share C10/T10 with parent/parentTree in the original; for the
# intervening case we fix the binding back to v1.1.0 after substitution.
mk02 owner2.sim-match.json  "$C11" "$T11" "$XM" "$(tree "$XM")"
mk02 owner2.sim-subidx.json "$C11" "$T11" "$XS" "$(tree "$XS")"
mk02 owner2.gap-samecommit.json "$C11" "$T11" "$X2" "$(tree "$X2")"
mk02 owner2.gap-intervening.json "$Y" "$(tree "$Y")" "$X1" "$(tree "$X1")"
python3 -I - "$F/manifests/owner2.gap-intervening.json" "$C11" "$T11" "$Y" "$(tree "$Y")" <<'EOF'
import sys
p,c11,t11,y,ty=sys.argv[1:]
b=open(p,'rb').read()
# restore binding to the active catalog (first occurrence order: binding appears before git in file)
b=b.replace(b'"catalogCommit": "'+y.encode(), b'"catalogCommit": "'+c11.encode())
b=b.replace(b'"catalogTree": "'+ty.encode(), b'"catalogTree": "'+t11.encode())
open(p,'wb').write(b)
EOF
flip(){ # file needle -> replace last hex char of needle
  local last=${2: -1}; local new=$([ "$last" = 0 ] && echo 1 || echo 0)
  sed "s/$2/${2%?}$new/" "$1"; }
flip "$MAN/owner1.json" "$I11" > "$F/manifests/owner1.bad-index-sha.json"
sed 's/"bytes": 19123/"bytes": 19124/' "$MAN/owner1.json" > "$F/manifests/owner1.bad-index-bytes.json"
flip "$F/manifests/owner2.sim-match.json" "$M01" > "$F/manifests/owner2.bad-manifest-sha.json"
flip "$F/manifests/owner2.sim-match.json" "$I11" > "$F/manifests/owner2.bad-index-sha.json"
sed "s/$I11/$(echo $I11 | tr a-f A-F)/" "$F/manifests/owner2.sim-match.json" > "$F/manifests/owner2.upper-index-sha.json"

# --- missing-object repos
# (a) what a 02-only operator holds: r5 + v1.0.0 + 02 runner, no v1.1.0 objects
git init -q --bare "$F/no-v110.git"
git -C "$F/no-v110.git" fetch -q "$REAL" 'refs/tags/release/repo-2026-12-01-r5:refs/tags/r5' 'refs/tags/catalog10:refs/tags/catalog10' 'refs/tags/owner-runner:refs/tags/owner-runner'
# (b) r5 + active v1.1.0 only, simulated runner absent
git init -q --bare "$F/no-runner.git"
git -C "$F/no-runner.git" fetch -q "$F/sim-repo" 'refs/tags/release/repo-2026-12-01-r5:refs/tags/r5' 'refs/tags/catalog11:refs/tags/catalog11'
# (c) blobless partial clone of sim-repo: commits/trees present, blobs absent, promisor remote set
git -C "$F/sim-repo" config uploadpack.allowFilter true
git -C "$F/sim-repo" config uploadpack.allowAnySHA1InWant true
git clone -q --bare --filter=blob:none "file://$F/sim-repo" "$F/blobless.git"
# (d) replace-object trap: v1.1.0 replaced by v1.0.0 via refs/replace (tool must ignore)
git clone -q --no-local --mirror "$F/sim-repo" "$F/replaced.git"
git -C "$F/replaced.git" replace "$C11" "$C10"

cat > "$F/ids.env" <<EOF
XM=$XM
XS=$XS
Y=$Y
X1=$X1
X2=$X2
TXM=$(tree "$XM")
EOF
cat "$F/ids.env"
