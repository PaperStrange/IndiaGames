import argparse
import json
import pathlib
import subprocess
import sys

# 为一个 development preview 写出 build manifest。
# 文件清单与 sha256 来自 validate-release.py --inventory，与 release 流程使用同一个工具。

parser = argparse.ArgumentParser(description="Write the build manifest of a development preview.")
parser.add_argument("--build", required=True, type=pathlib.Path, help="exported build folder")
parser.add_argument("--game", required=True, help="game id, e.g. thirteenth-bell")
parser.add_argument("--version", required=True, help="version, e.g. 0.1.0")
parser.add_argument("--source-commit", required=True, help="full commit of the game source")
parser.add_argument("--output", required=True, type=pathlib.Path, help="manifest file to write")
arguments = parser.parse_args()

validator = pathlib.Path(__file__).with_name("validate-release.py")
inventory = json.loads(
    subprocess.run(
        [sys.executable, str(validator), "--inventory", str(arguments.build)],
        check=True,
        capture_output=True,
        text=True,
    ).stdout
)
build_bytes = sum(path.stat().st_size for path in arguments.build.rglob("*") if path.is_file())

manifest = {
    "schema_version": 1,
    "kind": "development-preview",
    "official_release": False,
    "game": arguments.game,
    "version": arguments.version,
    "source_commit": arguments.source_commit,
    "build_inventory_sha256": inventory["sha256"],
    "build_files": inventory["files"],
    "build_bytes": build_bytes,
    "public_path": f"development/{arguments.game}/{arguments.version}/",
}
arguments.output.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(f"Manifest: {arguments.output} ({len(inventory['files'])} files, {build_bytes} bytes)")
