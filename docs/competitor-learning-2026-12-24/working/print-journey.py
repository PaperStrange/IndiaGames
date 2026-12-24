import json
import sys
from pathlib import Path

# 用法: python3 print-journey.py <journey JSON>
# 打印每一步里页面文字相对上一步的变化。
journey = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
previous_lines: list[str] = []
for step in journey["steps"]:
    lines = [line for line in step["visibleText"].split("\n") if line.strip()]
    added = [line for line in lines if line not in previous_lines]
    removed = [line for line in previous_lines if line not in lines]
    print(f"== {step['stepName']} (t={step['secondsSinceStart']} s)")
    for line in added:
        print(f"  + {line}")
    for line in removed:
        print(f"  - {line}")
    previous_lines = lines
print("page errors:", journey["pageErrors"])
