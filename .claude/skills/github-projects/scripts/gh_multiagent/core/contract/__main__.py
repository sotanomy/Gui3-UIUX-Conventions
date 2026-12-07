"""`python -m gh_multiagent.core.contract --self-check` (and the legacy `gh_multiagent/contract.py` shim)."""
import sys

from gh_multiagent.core.contract.cli import main

if __name__ == "__main__":
    try:
        sys.exit(main())
    except ValueError as err:
        print(f"error: {err}", file=sys.stderr)
        sys.exit(1)
