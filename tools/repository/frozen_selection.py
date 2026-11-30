"""Read the release owner's versioned selection using its explicitly approved paths."""


def verifier_selection(source):
    release = source["releaseDownloads"]
    git = source["gitDelivery"]
    counts = source["counts"]
    entries = source["expectedRuntimeEntries"]
    paths = {entry["zipMember"] for entry in entries}
    if len(paths) != len(entries) or len(entries) != counts["runtimeZipTotalMembers"]:
        raise ValueError("expectedRuntimeEntries must list each approved runtime member exactly once")

    packages = []
    for package in source["selectedPackages"]:
        tarball = package["tarball"]
        demo = package["dedicatedDemo"]
        registration = package["driveRegistration"]
        packages.append({
            "name": package["npmName"], "version": package["version"],
            "repoDirectory": package["repoDirectory"], "formalPin": package["formalPin"],
            "tarballMember": tarball["zipMember"], "tarballSha256": tarball["sha256"],
            "tarballBytes": tarball["bytes"], "tarballDriveId": tarball["latestDriveId"],
            "demo": {"member": demo["zipMember"], "sha256": demo["sha256"],
                     "bytes": demo["bytes"], "driveId": demo["latestDriveId"]},
            "driveFolderId": registration["latestRegisteredFolderId"],
            "driveParentId": registration["latestRegisteredParentId"],
            "driveContentFolderId": registration.get("actualTarballParentId", registration["latestRegisteredFolderId"]),
            "nestedUnderPackage": registration["nestedUnderPackageKey"],
        })
        if registration.get("actualDemoParentId", registration["latestRegisteredFolderId"]) != registration.get("actualTarballParentId", registration["latestRegisteredFolderId"]):
            raise ValueError(f"Dedicated demo parent differs from its package: {package['npmName']}")

    if len({p["name"] for p in packages}) != counts["selectedNpmPackages"]:
        raise ValueError("Selected npm identities disagree with counts.selectedNpmPackages")
    if len({p["demo"]["member"] for p in packages}) != counts["dedicatedOfflineDemos"]:
        raise ValueError("Dedicated demos disagree with counts.dedicatedOfflineDemos")
    formal = {row["npmName"]: row["pinnedVersion"] for row in source["formalPins"]}
    if formal != {p["name"]: p["formalPin"] for p in packages if p["formalPin"]}:
        raise ValueError("formalPins disagrees with the selected packages")

    compatibility = source.get("containersDualVersionRule", {}).get("sharedWorkbenchCompatibility", source["compatibilityInputs"]["containersAlpha3"])
    by_id = {e["driveId"]: e for e in entries if e.get("driveId")}
    reference = source["uiContainerReferenceRule"]
    local = [reference["includedInteractiveHtml"], reference["includedEditableSource"]]
    external = reference["optionalExternalStaticExport"]
    peers = source["compatibilityInputs"].get("lockedExternalPeers", [])
    names = {"runtimeZip": "runtime_zip", "repositoryZip": "repo_zip",
             "gitBundle": "bundle", "checksumReceipt": "receipt"}
    downloads = {}
    for key, role in names.items():
        row = release["files"][key]
        downloads[role] = {**row, "sha256": row.get("sha256") or row["observedFileSha256"]}
    data = {
        "releaseId": source["releaseId"], "repositoryTag": git["releaseTag"],
        "expectedCommit": git["commitOid"], "expectedTree": git["treeOid"],
        "previousRepositoryTag": git["previousTag"], "packages": packages,
        "formalPins": formal, "expectedFormalPinCount": counts["formalMaturityPins"],
        "expectedMembers": entries,
        "compatibility": [{
            "name": compatibility["npmName"], "version": compatibility["version"],
            "member": compatibility["zipMember"], "sha256": compatibility["sha256"],
            "bytes": compatibility["bytes"], "repoDirectory": compatibility.get("repoDirectory"),
            "driveId": compatibility["latestDriveId"],
            "driveParentId": by_id[compatibility["latestDriveId"]].get("driveParentId", reference["parentFolderId"]),
        }],
        "lockedExternalPeers": [{"name": p["npmName"], "version": p["version"],
                                 "member": p["zipMember"], "sha256": p["sha256"]} for p in peers],
        "references": [{
            "id": "ui-container-atlas", "version": reference.get("version"),
            "ownerPackage": "@gui3/containers", "driveFolderId": reference["folderId"],
            "driveParentId": reference["parentFolderId"],
            "files": [{"member": r["zipMember"], **r} for r in local] +
                     [{**external, "optionalExternal": True}],
        }],
        "held": [{"name": p["npmName"], "version": p["version"],
                  "tarballSha256": p.get("stagedTarballSha256"), "reason": p.get("reason")}
                 for p in source["heldAndForbiddenInRelease"]["heldPackages"]],
        "drive": {"latestStandardRootId": release["latestStandardRootFolderId"],
                  "releasesFolderId": release["releaseParentFolderId"], "releaseFiles": downloads},
    }
    # An adopted reference recipe can include a tarball without selecting another
    # working package. Its exact member and bytes still come from the frozen entry.
    for entry in entries:
        if entry["role"] == "adopted_reference_recipe_tarball":
            data["references"].append({
                "id": entry["entryId"], "driveFolderId": entry["driveParentId"],
                "files": [{**entry, "member": entry["zipMember"]}],
            })

    # A later correction of the frozen inventory can reuse a dated observation.
    # Snapshot freshness compares with the release, not with this file's edit time.
    data["minSnapshotTimestamp"] = source.get("minimumDriveObservationUtc", source["frozenAtUtc"])
    return data
