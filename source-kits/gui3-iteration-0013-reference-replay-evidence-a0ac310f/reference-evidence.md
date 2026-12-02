# Reference replay and coverage delta

The ZIP contains the planner’s local r5 reference results and the actual four-entry GOV-COV-001 change mapping. The prospective 0013 implementation still requires owner patches, an independent verdict on a frozen kit and hosted evidence. See receipt.json for commands, scope, tools and exact identities.

The reference bundle, links and per-case inventory are in [Latest Standard](https://docs.google.com/document/d/1ihTU_Gq0OoynJqXpJaKM20RL8Hyg_uAVyPBjGNoEi-8/edit). Browser and Node outputs come from a clean extraction. The two inventories contain 167 and 170 descendants. Three entries were added and the existing release index changed. Two complete scans of the current tree agreed.

## Reproduce the mapping

Set up a directory containing the extracted [incremental checker](https://drive.google.com/file/d/1OpPDBNpgjiZw49rSSKEySInU0r66UBSp/view) as checker/ and extract this evidence ZIP next to it. From delta-evidence/ run the following commands. The normal mapping returned MAPPED with exit 0. Removing only the guide mapping returned HOLD with exit 1. The full pilot is separately owned and has a filed VISUAL.N13 HOLD.

```sh
node ../checker/coverage-delta.mjs diff --base latest-previous.json --head latest-coverage.json --base-kit ../checker/samples/r5-pilot-registry --head-kit ../checker/samples/r5-pilot-registry
node ../checker/coverage-delta.mjs check --base latest-previous.json --head latest-coverage.json --base-kit ../checker/samples/r5-pilot-registry --head-kit ../checker/samples/r5-pilot-registry --decisions coverage-decisions.json
node ../checker/coverage-delta.mjs check --base latest-previous.json --head latest-coverage.json --base-kit ../checker/samples/r5-pilot-registry --head-kit ../checker/samples/r5-pilot-registry --decisions missing-guide.json
```
