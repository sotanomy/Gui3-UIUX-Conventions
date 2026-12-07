import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PLAN = ROOT / "plans/v0.6.0-gui3-multiagent-and-component-atlas.plan.json"
# Drive IDs that belong to the github-multiagent-plugin workspace; GUI3 must never reference them.
PLUGIN_DRIVE_IDS = (
    "1GFvp7BzvGmbRNaygyEbuYTqmSKqU5il3", "1HWmTNiSho2CyvBc4M-JHPdxzFzJSGs-7", "1i5ZeRJExMAxQpwaf-ExCw03d3RghrDHa",
    "1X1sZZzoQi6FWIia5EJYnrMdSOm8sJ9TZ", "14_tZWmvPDluEBXFILjUxaBFTR0jrxadv", "1fQbDluMtawQXPbQrH6293NzRc1bvij1_",
    "1RgWzvh6u9rVtRyMv5jsWaW307U-t3Y14", "1vs4f3lHloqgT2lCkoIkHFvyp5pQjZ65U", "1bLKV2Q8ETzlElrh0f8iWR09tIXwLf9ev",
    "1ydZLx7ThlIAo4brLL7gtb9FnhplJBwmR6_mdEGvBchs", "1v0F4vQJqKXufZF0ezTkaT-ggwwyrLVYAcmdU3p6knYg",
    "1I0UDuCcDkoJOoTgxCHA3DLJeFIiLsZc2AmnNnj3Am-E",
)


def load(rel: str, name: str):
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def read_json(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))
