import json
import sys
from pathlib import Path

# 用法: python3 print-stickman.py <journey JSON>
# 打印每次可见文件集合发生变化的时刻，以及每次画图的记录。
journey = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
print("stroke kind:", journey["strokeKind"])
previous_files: list[str] = []
for entry in journey["timeline"]:
    if entry["files"] != previous_files:
        print(f"t={entry['seconds']:>6} s paths={entry['pathCount']:>4} files={' '.join(entry['files'])}")
        previous_files = entry["files"]
for action in journey["actions"]:
    print("action", action)
print("page errors:", journey["pageErrors"][:5])
