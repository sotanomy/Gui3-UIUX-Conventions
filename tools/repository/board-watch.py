#!/usr/bin/env python3
"""Wait, read-only, for the next useful event on a published tooling milestone.

Each poll runs `board-next.py ITERATION --json` with the same --session ID and never --claim. The
watcher backs off from --interval up to --max-interval while nothing changes, starts again from
--interval when the board moves, and stops on the first useful result:

  actionable    0  This session has work: a ready Issue, its own claim, a repair, a review, a
                   reconciliation or a plan to publish. Each Issue, its action and links are printed.
  unavailable   3  --max-failures consecutive board reads failed. The last error is printed.
  complete      4  The milestone is verified complete. Read the iteration pointer again.
  timeout       5  --max-wait elapsed while CI, a PR or another session was still active.
  blocked       6  Nothing is actionable or in progress. The printed action names who must act.
  interrupted 130  The caller stopped the wait.

A usage error exits 2.

Timeouts, blocks and interruptions list the in-progress work or blocker that will resume the session.
Pass --awaiting-review N for a PR you authored. Its peer review no longer wakes you, but a repair does.
"""

import argparse
import json
import os
from pathlib import Path
import re
from runpy import run_path
import subprocess
import sys
import time


BOARD_NEXT = Path(__file__).with_name("board-next.py")
# Follow the board's own definition of actionable work. The fallback matches board-next at 0026.
ACTIONABLE = frozenset(run_path(str(BOARD_NEXT)).get(
    "ACTIONABLE", {"ready", "resume", "review_pr", "fix_pr", "reconcile", "publish_plan", "recover_plan"}))
IN_FLIGHT = frozenset({"wait_ci", "wait_pr", "active"})
SESSION = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}")
RESULTS = {"actionable": 0, "unavailable": 3, "complete": 4, "timeout": 5, "blocked": 6, "interrupted": 130}
LINKS = ("url", "pr", "check_run", "branch_url")


class ReadError(RuntimeError):
    """The board report could not be read. The watcher retries it within its limits."""


def board_reader(iteration, session=None, run=subprocess.run):
    """Return a read-only report function. A claim is never part of the command."""
    command = [sys.executable, str(BOARD_NEXT), iteration, "--json"] + (["--session", session] if session else [])

    def read():
        done = run(command, capture_output=True, text=True, encoding="utf-8")
        if done.returncode:
            raise ReadError((done.stderr or done.stdout or "").strip() or f"board-next exited {done.returncode}.")
        try:
            report = json.loads(done.stdout)
        except ValueError as error:
            raise ReadError("The board report was not valid JSON.") from error
        if not (isinstance(report, dict) and isinstance(report.get("tasks"), list) and isinstance(report.get("state"), str)):
            raise ReadError("The board report has no task list or state.")
        return report

    read.command = command
    return read


def links(row):
    return " · ".join(row[key] for key in LINKS if row.get(key))


def describe(row, before=None):
    state = row.get("state", "?") if before in (None, row.get("state")) else f"{before} → {row.get('state', '?')}"
    text = f"#{row.get('issue', '?')} {state} · {row.get('action', '')}".rstrip()
    return f"{text} {links(row)}".rstrip()


def upstream(row):
    """Name the in-progress work or blocker that a waiting row depends on."""
    lines = []
    for blocker in row.get("blockers", []):
        source = blocker.get("upstream")
        if source:
            lines.append(f"  waits for #{source['issue']} {source['state']} · {source.get('action', '')} {links(source)}".rstrip())
        elif blocker.get("url"):
            kind = "external Issue" if blocker.get("external") else "Issue"
            lines.append(f"  waits for {kind} {blocker['url']} ({blocker.get('state') or 'unknown'})")
    return lines


def classify(report, awaiting=frozenset()):
    """Return the board result and the rows that explain it."""
    rows = report["tasks"]
    if report.get("complete"):
        return "complete", []
    mine = [r for r in rows if r.get("state") == "review_pr" and r.get("issue") in awaiting]
    work = [r for r in rows if r.get("state") in ACTIONABLE and r not in mine]
    if work:
        return "actionable", work
    if not rows and report["state"] in ACTIONABLE:
        return "actionable", [{"issue": "-", "state": report["state"], "action": report.get("next", ""), "url": report.get("url")}]
    waiting = [r for r in rows if r.get("state") in IN_FLIGHT or r in mine
               or any(b.get("work_in_progress") for b in r.get("blockers", []))]
    if waiting:
        return "waiting", waiting
    unread = [r for r in rows if r.get("state") == "external"]
    if unread:
        return "unread", unread
    return "blocked", [r for r in rows if r.get("state") != "complete"]


def fingerprint(report):
    return (report.get("main"), report.get("state"),
            tuple((r.get("issue"), r.get("state"), r.get("pr"), r.get("head"), r.get("check_run")) for r in report["tasks"]))


def watch(read, *, clock=None, sleep=None, max_wait=None, interval=30.0, max_interval=120.0,
          max_failures=5, awaiting=()):
    """Poll until a useful result. All waiting goes through the injected sleep and clock."""
    clock, sleep = clock or time.monotonic, sleep or time.sleep
    if interval <= 0 or max_interval < interval or max_failures < 1 or (max_wait is not None and max_wait < 0):
        raise ValueError("Use a positive interval, a maximum interval at least as long, a nonnegative maximum wait "
                         "and at least one allowed read failure.")
    awaiting = frozenset(awaiting)
    start, delay, polls, failures = clock(), interval, 0, 0
    report = error = previous = None
    seen = {}
    rows = []

    def outcome(result, rows=(), **extra):
        return {"result": result, "exit": RESULTS[result], "polls": polls, "elapsed": clock() - start,
                "main": (report or {}).get("main"), "milestone": (report or {}).get("milestone"),
                "url": (report or {}).get("url"), "rows": [dict(r, before=seen.get(r.get("issue"))) for r in rows], **extra}

    try:
        while True:
            polls += 1
            try:
                current = read()
            except ReadError as failure:
                failures, error = failures + 1, str(failure)
                if failures >= max_failures:
                    return outcome("unavailable", rows, error=error, failures=failures)
                changed = False
            else:
                report, error = current, None
                result, rows = classify(report, awaiting)
                if result == "unread":
                    failures, error = failures + 1, "; ".join(f"#{r['issue']}: {r.get('error') or r.get('action')}" for r in rows)
                    if failures >= max_failures:
                        return outcome("unavailable", rows, error=error, failures=failures)
                else:
                    failures = 0
                    if result in ("actionable", "complete", "blocked"):
                        return outcome(result, rows)
                changed = previous is not None and fingerprint(report) != previous
                previous = fingerprint(report)
                seen.update({r.get("issue"): r.get("state") for r in report["tasks"]})
            elapsed = clock() - start
            if max_wait is not None and elapsed >= max_wait:
                return outcome("unavailable" if error and report is None else "timeout", rows,
                               **({"error": error} if error else {}))
            delay = interval if changed else delay
            sleep(delay if max_wait is None else min(delay, max_wait - elapsed))
            delay = min(delay * 2, max_interval)
    except KeyboardInterrupt:
        return outcome("interrupted", rows)


def render(iteration, result):
    head = f"{result['result']} · {iteration}"
    if result.get("main"):
        head += f" on main {result['main']}"
    lines = [f"{head} · {result['polls']} poll(s) in {result['elapsed']:.0f}s"]
    kind = result["result"]
    if kind == "complete":
        lines.append(f"Milestone #{result['milestone']} is verified complete {result.get('url') or ''}".rstrip()
                     + ". Read control/project-plans/agent-workflow.current again for a promoted iteration.")
    elif kind == "actionable":
        lines.append("Resume with:")
    elif kind == "blocked":
        lines.append("Nothing is actionable or in progress. Resume after the party named below acts:")
    elif kind in ("timeout", "interrupted"):
        lines.append("Still waiting. Work resumes after one of these events:" if result["rows"] else "No board was read.")
    if result.get("error"):
        lines.append(f"Last read error: {result['error']}")
    for row in result["rows"]:
        lines.append(describe(row, row.get("before") if kind == "actionable" else None))
        if kind != "actionable":
            lines.extend(upstream(row))
    return "\n".join(lines)


def main(argv=None, *, reader=None, clock=None, sleep=None, out=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("iteration", help="Published tooling iteration, such as control/iterations/0026")
    parser.add_argument("--session", default=os.environ.get("GUI3_BOARD_SESSION"),
                        help="Your persisted board session ID, unchanged on every poll")
    parser.add_argument("--max-wait", type=float, help="Stop with timeout after this many seconds (default: no limit)")
    parser.add_argument("--interval", type=float, default=30.0, help="First and reset delay in seconds (default 30)")
    parser.add_argument("--max-interval", type=float, default=120.0, help="Backoff ceiling in seconds (default 120)")
    parser.add_argument("--max-failures", type=int, default=5, help="Consecutive failed reads before unavailable (default 5)")
    parser.add_argument("--awaiting-review", type=int, action="append", default=[], metavar="ISSUE",
                        help="Do not wake for the peer review of this Issue's PR. A repair still wakes you.")
    parser.add_argument("--json", action="store_true", help="Print the result as JSON")
    args = parser.parse_args(argv)
    if args.session is not None and not SESSION.fullmatch(args.session):
        parser.error("Use the same 1–128 character session ID that board-next.py accepts.")
    read = reader or board_reader(args.iteration, args.session)
    try:
        result = watch(read, clock=clock, sleep=sleep, max_wait=args.max_wait, interval=args.interval,
                       max_interval=args.max_interval, max_failures=args.max_failures, awaiting=args.awaiting_review)
    except ValueError as error:
        parser.error(str(error))
    print(json.dumps({"iteration": args.iteration, **result}, indent=2) if args.json else render(args.iteration, result), file=out or sys.stdout)
    return result["exit"]


if __name__ == "__main__":
    sys.exit(main())
