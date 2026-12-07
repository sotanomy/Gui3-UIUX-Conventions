"""github-multiagent: GitHub Projects coordination, planning and release tooling.

Since v0.14.0 the package is layered into seven domains (see `_layout.DOMAINS`). Every pre-0.14 flat module path such
as `gh_multiagent.queue` still imports: an alias finder maps it to the *same module object* as its domain home
(`gh_multiagent.orchestration.queue`), so `mock.patch("gh_multiagent.queue.x")` and `python -m gh_multiagent.workflow`
keep working. `__path__` also bridges the legacy `skills/github-projects/scripts/gh_multiagent` shim directory.
"""
from __future__ import annotations

import importlib
import importlib.abc
import importlib.util
import sys
from pathlib import Path as _Path

from ._layout import DOMAINS, LEGACY_MODULES

__all__ = ["DOMAINS", "LEGACY_MODULES"]


def _bridge_path() -> None:
    """Keep the real package directory first and add the legacy shim directory (when present) after it."""
    here = _Path(__file__).resolve().parent
    real = here if (here / "_layout.py").is_file() else None
    candidates = [real] if real else []
    if real is not None and len(real.parents) > 1:
        candidates.append(real.parents[1] / "skills/github-projects/scripts/gh_multiagent")
    for candidate in candidates:
        text = str(candidate)
        if candidate.is_dir() and text not in __path__:
            __path__.append(text)


class _LegacyAlias(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    """Resolve `gh_multiagent.<legacy>` to the domain module object itself (not a copy)."""

    prefix = __name__ + "."

    def find_spec(self, fullname, path=None, target=None):
        if not fullname.startswith(self.prefix):
            return None
        home = LEGACY_MODULES.get(fullname[len(self.prefix):])
        if home is None:
            return None
        spec = importlib.util.spec_from_loader(fullname, self)
        spec.loader_state = self.prefix + home
        return spec

    def create_module(self, spec):
        module = importlib.import_module(spec.loader_state)
        spec.loader_state = (spec.loader_state, module.__spec__)
        return module

    def exec_module(self, module):
        # The import system stamped the alias spec onto the real module; restore the real one.
        _home, real_spec = module.__spec__.loader_state if isinstance(module.__spec__.loader_state, tuple) else (None, None)
        if real_spec is not None:
            module.__spec__ = real_spec

    def get_code(self, fullname):
        """`python -m gh_multiagent.<legacy>` runs the domain module as __main__."""
        home = self.prefix + LEGACY_MODULES[fullname[len(self.prefix):]]
        return compile(f"import runpy\nrunpy.run_module({home!r}, run_name='__main__', alter_sys=True)\n",
                       f"<legacy alias {fullname}>", "exec")

    def is_package(self, fullname):
        return False


def _install_alias() -> None:
    if not any(type(finder).__name__ == "_LegacyAlias" and getattr(finder, "prefix", "") == _LegacyAlias.prefix
               for finder in sys.meta_path):
        sys.meta_path.insert(0, _LegacyAlias())


_bridge_path()
_install_alias()
