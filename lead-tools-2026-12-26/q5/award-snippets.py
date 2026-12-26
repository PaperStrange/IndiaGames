import csv
import importlib.util
import re
import sys
from pathlib import Path

# 列出介绍里出现 award 字样、但不在 RESEARCH.md 那 42 个 game 里的 entry，只打印字样前后的文字，供人工判断

MODULE_PATH = Path('.scratch/q5/select-material.py')
DATA_PATH = Path('.scratch/ggj-study/data/games.csv')
AWARD_PATTERN = re.compile(
    r"winner of|won the|won best|won 1st|won first|1st place|first place|2nd place|second place|3rd place|third place|"
    r"award|audience choice|people'?s choice|voted best|"
    r"获奖|最佳|冠军|一等奖|二等奖|三等奖|人气奖|受賞|最優秀|ganador|premio|gewinner|lauréat",
    re.IGNORECASE,
)
SNIPPET_BEFORE = 70
SNIPPET_AFTER = 90

spec = importlib.util.spec_from_file_location('select_rules', MODULE_PATH)
rules = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rules)
known_names = {rules.normalise(name) for _, _, names in rules.AWARDED_BY_SITE for name in names}
known_names |= {rules.normalise(name) for name in rules.SELF_REPORTED_AWARDED}

csv.field_size_limit(sys.maxsize)
with DATA_PATH.open(newline='', encoding='utf-8') as data_file:
    rows = list(csv.DictReader(data_file))

for row in rows:
    match = AWARD_PATTERN.search(row['about'])
    if match is None or rules.normalise(row['name']) in known_names:
        continue
    snippet = row['about'][max(0, match.start() - SNIPPET_BEFORE):match.end() + SNIPPET_AFTER].replace('\n', ' ')
    print(f'{row["year"]} {len(row["about"]):5} {row["name"][:40]} | {snippet}')
