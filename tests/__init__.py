"""Package discovery hook for stdlib `python3 -m unittest discover -s tests -t .`."""
from pathlib import Path


def load_tests(loader, standard_tests, pattern):
    suite = standard_tests
    multiagent_dir = Path(__file__).resolve().parent / "multiagent"
    if multiagent_dir.is_dir():
        suite.addTests(loader.discover(start_dir=str(multiagent_dir), pattern=pattern or "test*.py", top_level_dir=str(multiagent_dir)))
    return suite
