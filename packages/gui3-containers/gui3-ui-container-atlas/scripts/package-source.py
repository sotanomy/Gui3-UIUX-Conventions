"""Compatibility entry point for the Node release packager. Build the site first."""
from pathlib import Path
import subprocess
import sys

script = Path(__file__).resolve().with_name("package-release.mjs")
raise SystemExit(subprocess.call(["node", str(script), *sys.argv[1:]]))
