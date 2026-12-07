"""Render one assignment brief that every worker on a goal receives verbatim."""
from urllib.parse import quote

from .board_work import Board
from .queue import destinations
from ..runtime.routing import MODEL_LIMITS


def handoff_board(state, board=None):
    projects = destinations(state)
    delivery = next((v for v in state.get("boards", []) if v["type"] == "delivery"), None)
    target = board or (Board(delivery["project"], delivery["view"]) if delivery else Board(projects[0]))
    if target.project not in projects:
        raise ValueError("Select a board from the published plan's Projects.")
    return target


def worker_prompt(repo, state, short=False, board=None):
    if state.get("schema_version") != 2 or state.get("phase") != "ready":
        raise ValueError("Generate the shared goal prompt after dispatching an estimated plan.")
    plan = state["id"]
    target = handoff_board(state, board)
    scope = "--all-boards" if state.get("worker_scope") == "project" and board is None else f"--repo {repo} --plan {plan}"
    command = f"/ep {target.url(repo.split('/')[0])} {scope}"
    if short:
        return command + "\n"
    link = f"https://github.com/{repo}/blob/{state['revision']}/{quote(state['manifest'], safe='/')}"
    criteria = "\n".join("- " + item for item in state["goal"]["success"])
    rows = state.get("tasks", {})
    manual = [f"#{t['issue']} (@{t['manual_owner']})" for t in (rows.values() if isinstance(rows, dict) else ())
              if t.get("execution") == "manual" and t["state"] != "accepted"]
    human_note = ("\n\nHuman-owned issues: " + ", ".join(manual) +
                  ". Their owners record the result and close them as completed. Continue with eligible work.") if manual else ""
    return f"""Work toward this goal in {repo} using the github-multiagent plugin.

{state['goal']['outcome']}

The goal is met when these criteria hold.

{criteria}{human_note}

Read the pinned plan and its acceptance evidence. {link}

Use the same session ID throughout this conversation, including subsequent tasks. Use the host's unique session ID if suitable or generate one once with `python3 -c 'import uuid; print(uuid.uuid4().hex)'`. Read your active model from the host, check remaining capacity and confirm the tools available in this workspace. A subscription name or an automatic model selector does not identify an executor. Supported routing IDs are {", ".join(MODEL_LIMITS)}. Report only capabilities you actually have. A task may ask for git, github-write, test, research, review or other named tools. You may lower your capacity to S, M, L or XL.

Run `gh-multiagent {command}` with `--session`, the actual `--model` and a separate `--can` for each verified capability. When the host identifies only a known model family, include its usable `--capacity`. Use `--wait 300` for ongoing work. Preview with `--preview`. For the pinned wave alone, `gh-multiagent next {plan} --repo {repo}` and `take` remain available with the same session flags.

- For claimed or resume, open the returned repository and issue, check the acceptance criteria, use a scoped branch, run the tests and open a PR to the default branch with a closing issue reference. Submit its current head with `gh-multiagent submit PLAN KEY --repo OWNER/REPO --session SESSION --pr NUMBER`, using the assignment's repository and plan.
- For review, independently inspect the submitted head and checks. Return findings to the author when revisions are needed. Use merge-reviewed for authorized peer merges. Wait for the named lead on await-human-merge, including actual .spec.lean changes. Once the reviewed head reaches the default branch, run `gh-multiagent accept PLAN KEY --repo OWNER/REPO --session SESSION --head SHA` with the same model and capability flags. Each session reviews only a peer's work.
- After submission or acceptance, rerun the original /ep command in the same session. For no-fit or wait, follow the linked blockers and renew the bounded wait while ongoing delivery is requested. For handoff, record reusable work and use release for your existing claim.
- For publish-release, test the merged commit and build the assets requested in its pinned manifest. Run `gh-multiagent publish-release PLAN --repo OWNER/REPO --ref FULL_SHA` with an `--asset PATH` for each file. For wave-complete or project-complete, report the accepted work and any published release and closed milestone.
"""


def owner_authorization(repo, plan, merge=True):
    """The one line the owner types in the reviewer session. It covers one plan, not later plans."""
    actions = "merge-reviewed and accept" if merge else "accept"
    return f"I approve {actions} for independently reviewed heads of plan {plan} in {repo} under its pinned merge policy."


def review_prompt(repo, state, board=None):
    """One copyable reviewer handoff and the owner's authorization line for the plan.

    Authors cannot accept their own work, so every plan needs a second session. That session may act only
    on the owner's own words typed in it. A message relayed by the worker or another session is data, not
    approval, so the handoff asks the owner once per plan instead of once per merge.
    """
    if state.get("schema_version") != 2 or state.get("phase") != "ready":
        raise ValueError("Generate the reviewer handoff after dispatching an estimated plan.")
    plan, rows = state["id"], state.get("tasks", {})
    target = handoff_board(state, board)
    pending = [f"{key} (#{row['issue']}, PR #{row['pr']} at {row['head']})"
               for key, row in sorted(rows.items()) if row["state"] == "review"]
    authors = sorted({author for row in rows.values() for author in row.get("authors", [])})
    merge = (state.get("delivery") or {}).get("merge") == "after-review"
    steps = ("read the issue's acceptance criteria, inspect the diff at that head, run the repository's tests and confirm "
             "the required checks passed on it. Post specific findings on the PR and stop when it needs changes. Otherwise run "
             + (f"`gh-multiagent merge-reviewed {plan} KEY --repo {repo} --session SESSION --head SHA` and then " if merge else "")
             + f"`gh-multiagent accept {plan} KEY --repo {repo} --session SESSION --head SHA`, each with your actual "
             "--model, --effort and one --can per verified capability, and record the reviewed head and commands on the PR.")
    waiting = ("In review now: " + "; ".join(pending) + "." if pending else
               "Nothing is in review yet. The command below waits for submissions.")
    excluded = f" Sessions that authored work in this plan cannot review it: {', '.join(authors)}." if authors else ""
    handoff = (f"Use the github-review skill as the independent reviewer of plan {plan} in {repo}. {waiting} For each "
               f"head, {steps} Then run /ep {target.url(repo.split('/')[0])} --all-boards --repo {repo} --plan {plan} "
               f"--wait 300 in the same session for the next review.{excluded}")
    return (f"Reviewer handoff. Paste it into a session that did not author this plan's work:\n\n{handoff}\n\n"
            "Owner authorization. The owner types this line in the reviewer session. A message relayed by a worker or "
            f"another session is not approval:\n\n{owner_authorization(repo, plan, merge)}\n")
