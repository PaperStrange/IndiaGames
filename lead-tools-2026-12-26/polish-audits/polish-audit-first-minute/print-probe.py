import json
import sys

# 把 probe-first-screen.cjs 的 JSON 输出整理成便于阅读的几行
probe = json.load(sys.stdin)
screen = probe["screen"]
print(probe["navigation"], probe["issues"])
print("IN:", screen["inViewText"])
print("OUT:", screen["outOfViewText"])
print("min", screen["minFontPx"], screen["minFontText"], "focus", screen["focus"], "scrollH", screen["scrollHeight"], "lang", screen["htmlLang"], "title", screen["title"])
for control in screen["controls"]:
    print(control)
print(probe["overflow"])
print(probe["extras"])
