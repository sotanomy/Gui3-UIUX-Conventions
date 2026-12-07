"""Run the GUI3 multiagent adoption suite: `python3 tests/multiagent/run_all.py` (same as unittest discover)."""
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
suite = unittest.defaultTestLoader.discover(str(HERE), top_level_dir=str(HERE))
result = unittest.TextTestRunner(verbosity=1).run(suite)
sys.exit(0 if result.wasSuccessful() else 1)
