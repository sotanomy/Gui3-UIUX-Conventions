"""Check the actual PR and its human review before merge or publication."""
from . import contract
from ..runtime.tiers import LOGIN


def _changed_paths(repo, number, pr) -> list[str]:
    count = pr.get("changed_files")
    if type(count) is not int or not 0 <= count <= 3000:
        raise ValueError(f"Cannot verify the complete changed-file list for PR #{number}.")
    if not count:
        return []
    files = list(repo.pages(f"/pulls/{number}/files"))
    if len(files) != count or any(not entry.get("filename") for entry in files):
        raise ValueError(f"GitHub returned an incomplete file list for PR #{number}.")
    latest = repo.api(f"/pulls/{number}")
    if any(pr[ref].get("sha") != latest[ref].get("sha") for ref in ("head", "base")):
        raise ValueError("The PR changed while checking its formal specification paths. Review the current head.")
    return [path for entry in files for path in (entry["filename"], entry.get("previous_filename") or "")]


def formal_change(repo, number, pr, task):
    if (task or {}).get("tier") == "L5" or any(label["name"] == "tier-l5" for label in pr.get("labels", [])):
        return True
    return any(path.endswith(".spec.lean") for path in _changed_paths(repo, number, pr))


def protected_change(repo, number, pr, task=None) -> bool:
    if (task or {}).get("tier") == "L5" or any(
        label["name"] in ("tier-l5", "needs-human") for label in pr.get("labels", [])
    ):
        return True
    return any(contract.is_protected_path(path) for path in _changed_paths(repo, number, pr))


def human_lead(repo, task):
    lead = (task or {}).get("human_lead")
    if lead and LOGIN.fullmatch(lead):
        return lead
    owner = repo.api("")["owner"]
    if owner["type"] == "User":
        return owner["login"]
    raise ValueError("An unexpected formal change in an organization needs a pinned human_lead. Move it to an L5 task.")


def is_user(user, login):
    return user and user.get("type") == "User" and (user.get("login") or "").casefold() == login.casefold()


def human_approval(repo, number, pr, lead):
    lead = lead.casefold()
    if not (pr.get("user") or {}).get("login") or pr["user"]["login"].casefold() == lead:
        raise ValueError(f"PR #{number} needs an independent human approver. The lead cannot approve their own PR.")
    reviews = [r for r in repo.pages(f"/pulls/{number}/reviews") if is_user(r.get("user"), lead)
               and r.get("submitted_at") and (not pr.get("merged_at") or r["submitted_at"] <= pr["merged_at"])
               and r.get("state") in ("APPROVED", "CHANGES_REQUESTED", "DISMISSED")]
    latest = max(reviews, key=lambda r: (r["submitted_at"], r["id"]), default={})
    if latest.get("state") != "APPROVED" or latest.get("commit_id") != pr["head"]["sha"]:
        raise ValueError(f"PR #{number} needs an undismissed approval from @{lead} on its current head.")


def human_signoff(repo, number, pr, task):
    lead = human_lead(repo, task)
    if not pr.get("merged_at") or not is_user(pr.get("merged_by"), lead):
        raise ValueError(f"PR #{number} requires a human merge by @{lead}.")
    human_approval(repo, number, pr, lead)


def check_formal_pr(repo, number, lead):
    """Check a repository CODEOWNER from trusted base CI, including PRs outside a plan."""
    if not LOGIN.fullmatch(lead):
        raise ValueError("Specify the repository's human code owner.")
    pr = repo.api(f"/pulls/{number}")
    protected = formal_change(repo, number, pr, {})
    if protected:
        human_approval(repo, number, pr, lead)
    return {"pr": number, "head": pr["head"]["sha"], "formal_review": "approved" if protected else "ordinary"}
