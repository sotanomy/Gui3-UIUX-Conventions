"""Aggregate optional worker outcomes without identifying individual workers."""
import re
from collections.abc import Mapping
from dataclasses import dataclass, field

from .routing import SIZES, profile


OUTCOMES = ("accepted", "handed-off", "blocked", "failed")
_FIELDS = {"attempt_id", "complexity", "model", "declared_fit", "outcome"}
_ATTEMPT_ID = re.compile(r"[0-9a-f]{32}\Z")


@dataclass
class _Attempt:
    complexities: set = field(default_factory=set)
    models: set = field(default_factory=set)
    declarations: set = field(default_factory=set)
    outcomes: set = field(default_factory=set)


def _bucket(values, label):
    if not values:
        return "missing"
    if len(values) != 1:
        return "conflict"
    return label(next(iter(values)))


def calibration_report(observations=()):
    """Group anonymous attempt records by planned size and reported model.

    An attempt ID joins partial records and prevents duplicate samples. The
    report exposes aggregate counts only and does not affect routing.
    """
    attempts = {}
    for row in observations:
        if not isinstance(row, Mapping) or row.keys() - _FIELDS:
            raise ValueError("Use only the documented calibration fields.")
        identity, size = row.get("attempt_id"), row.get("complexity")
        if not isinstance(identity, str) or not _ATTEMPT_ID.fullmatch(identity):
            raise ValueError("Use a fresh, opaque 32-character hexadecimal attempt ID.")
        if size not in SIZES:
            raise ValueError("An observation needs a planned complexity of S, M, L or XL.")
        label, declaration, outcome = row.get("model"), row.get("declared_fit"), row.get("outcome")
        if label is not None and not isinstance(label, str):
            raise ValueError("An observed model label must be a string.")
        if declaration is not None and type(declaration) is not bool:
            raise ValueError("Declared fit must be true, false or omitted.")
        if outcome is not None and outcome not in OUTCOMES:
            raise ValueError("Use a documented outcome or omit it when none was recorded.")
        # Reuse routing's label normalization, including family labels, but do
        # not use the resulting capacity or infer fit from the model.
        model = profile(label, capacity=SIZES[-1])["model"]
        attempt = attempts.setdefault(identity, _Attempt())
        attempt.complexities.add(size)
        if model is not None:
            attempt.models.add(model)
        if declaration is not None:
            attempt.declarations.add(declaration)
        if outcome is not None:
            attempt.outcomes.add(outcome)

    groups = {}
    unclassified = 0
    for attempt in attempts.values():
        if len(attempt.complexities) != 1 or len(attempt.models) > 1:
            unclassified += 1
            continue
        size = next(iter(attempt.complexities))
        model = next(iter(attempt.models), None)
        group = groups.setdefault((size, model), {
            "complexity": size, "model": model, "attempts": 0,
            "declared": dict.fromkeys(("fit", "not-fit", "missing", "conflict"), 0),
            "outcomes": dict.fromkeys((*OUTCOMES, "missing", "conflict"), 0),
        })
        group["attempts"] += 1
        group["declared"][_bucket(attempt.declarations, lambda value: "fit" if value else "not-fit")] += 1
        group["outcomes"][_bucket(attempt.outcomes, str)] += 1

    ordered = sorted(groups, key=lambda key: (SIZES.index(key[0]), key[1] is None, key[1] or ""))
    return {"attempts": len(attempts), "unclassified": unclassified, "groups": [groups[key] for key in ordered]}
