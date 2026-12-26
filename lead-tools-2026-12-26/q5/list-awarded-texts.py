import csv
import importlib.util
import sys
from pathlib import Path

# 只列出每个 site-awarded game 在数据里有没有、文字多长、" the " 出现几次；不打印文字本身

MODULE_PATH = Path('.scratch/q5/select-material.py')
DATA_PATH = Path('.scratch/ggj-study/data/games.csv')

spec = importlib.util.spec_from_file_location('select_rules', MODULE_PATH)
rules = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rules)

csv.field_size_limit(sys.maxsize)
with DATA_PATH.open(newline='', encoding='utf-8') as data_file:
    rows = list(csv.DictReader(data_file))

for site, year, names in rules.AWARDED_BY_SITE:
    for name in names:
        matches = [row for row in rows if row['year'] == year and rules.normalise(row['name']) == rules.normalise(name)]
        if not matches:
            print(f'{site:10} not in the data: {name}')
            continue
        row = max(matches, key=lambda match: len(match['about']))
        text = row['about']
        print(f'{site:10} rows {len(matches)} length {len(text):5} the-count {text.casefold().count(" the "):3} usable {rules.is_usable(text)}: {name}')
