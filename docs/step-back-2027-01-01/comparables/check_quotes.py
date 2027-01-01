import pathlib
import re

# 核对 COMPARABLES.md 里每一句引文：它必须逐字出现在 sources/、owner 的笔记或 play-notes.md 里。
HERE = pathlib.Path(__file__).parent
REPOSITORY = HERE.parents[2]
MINIMUM_WORDS = 3
source_files = [
    *(HERE / "sources").glob("*.txt"),
    REPOSITORY / ".scratch/jam-readiness-records/OWNER-NOTES-2026-12-30-play.md",
    REPOSITORY / "docs/knowledge/play-notes.md",
]


def normalise(text):
    return " ".join(text.replace("“", '"').replace("”", '"').replace("’", "'").split())


texts = {path.name: normalise(path.read_text(encoding="utf-8")) for path in source_files}
document = (HERE.parent / "COMPARABLES.md").read_text(encoding="utf-8")
missing = 0
checked = 0
for line in document.splitlines():
    for quote in re.findall(r'"([^"]+)"', line):
        wanted = normalise(quote).rstrip(".,")
        if len(wanted.split()) < MINIMUM_WORDS:
            continue
        checked += 1
        if not any(wanted in text for text in texts.values()):
            missing += 1
            print("NOT FOUND:", quote)
print("checked", checked, "missing", missing)
