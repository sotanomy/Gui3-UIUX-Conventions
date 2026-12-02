#!/usr/bin/env bash
# Executor 03: rebuild the REAL 0013 Git objects used for the 0014 tooling review (F-03-006 replay).
# Usage: prepare-real.sh <dir holding the 7 downloaded inputs> <out-dir (must not exist)>
# Inputs (verify first; this script re-checks them):
#   GUI3-r5-full-bundle-part-0{1..4}-of-04.zip, 0013-01-conventions-coverage-catalog-v1.1.0.patch,
#   0013-01-conventions-coverage-catalog.patch, 0013-02-conventions-coverage-runner.bundle
set -euo pipefail
IN=$1; OUT=$2
[ -e "$OUT" ] && { echo "refusing: $OUT exists" >&2; exit 2; }
mkdir -p "$OUT/parts"
( cd "$IN" && sha256sum -c --quiet ) <<'EOF'
4d1e13c3cc9dfa9fce4727e8f8c96e8335d4724821753b9703c3a37575110071  GUI3-r5-full-bundle-part-01-of-04.zip
51421e76da8b652b8b97c299073799b653ebeb53c6b0f6f3254bae55c1963cf5  GUI3-r5-full-bundle-part-02-of-04.zip
cb5eba79e1935b802ff463d81fdda3fe2c3cde1c3a6ea4ffbb9bd45d7df480fc  GUI3-r5-full-bundle-part-03-of-04.zip
618ebb60b69202baa5e426f5bedecfc56f3b174f34dfdecaff5940e3ed3b7c28  GUI3-r5-full-bundle-part-04-of-04.zip
80b8b2ee3d0c039018932fd35986d8ff76667c523b4a1b2df02a65e40c224bab  0013-01-conventions-coverage-catalog-v1.1.0.patch
c6b661927bad8b9dc22ecdb1b2d57a5b32784701995f468666175ca2ad9dcff6  0013-01-conventions-coverage-catalog.patch
c758a740efdedefd869ecdc5e3ec8d636c2ad3ed65166004ef8e32fd894dc087  0013-02-conventions-coverage-runner.bundle
EOF
for p in 01 02 03 04; do unzip -q -o "$IN/GUI3-r5-full-bundle-part-$p-of-04.zip" -d "$OUT/parts"; done
cat "$OUT"/parts/r5-part-0{1,2,3,4}.bin > "$OUT/r5.bundle"
echo "e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32  $OUT/r5.bundle" | sha256sum -c --quiet
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
git -c advice.detachedHead=false clone -q --branch release/repo-2026-12-01-r5 "$OUT/r5.bundle" "$OUT/objects"
cd "$OUT/objects"
export GIT_COMMITTER_NAME='Gemini Carbon A (Executor 01)' GIT_COMMITTER_EMAIL='executor-01@gui3.local'
R5=6db2fa4720dd21761ae8a3631e52c732efa4282a
git -c advice.detachedHead=false checkout -q --detach $R5
git -c commit.gpgsign=false am -q --committer-date-is-author-date "$IN/0013-01-conventions-coverage-catalog-v1.1.0.patch"; git tag catalog11
git -c advice.detachedHead=false checkout -q --detach $R5
git -c commit.gpgsign=false am -q --committer-date-is-author-date "$IN/0013-01-conventions-coverage-catalog.patch"; git tag catalog10
git fetch -q "$IN/0013-02-conventions-coverage-runner.bundle" HEAD; git tag owner-runner FETCH_HEAD
git -c advice.detachedHead=false checkout -q --detach $R5
test "$(git rev-parse catalog11 catalog11^{tree} catalog10 owner-runner owner-runner^{tree} | tr '\n' ' ')" = \
  "a39a7a6561cba074f4f510c468a856d6ecd0b3e0 cd2a7bc5473b827d21be26988c7c2b947c599d46 0631330d757de420f1b406b37d705339e4c2d2d3 c7140d0b512d9b12865852d7520783072ad8a027 a4639b7a4cc07c5eaa5884a8533c354db2e8e571 " \
  && echo "real 0013 objects OK: r5 6db2fa47, v1.1.0 a39a7a65, v1.0.0 0631330d, 02 c7140d0b"
