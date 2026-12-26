import csv
import importlib.util
import math
import sys
from pathlib import Path

# 三个数：加上自述 award 的 game 之后可用的文字有多少；memory reading 的最好结果有多大可能是偶然；三个 pitch 全部 weak 的可能

MODULE_PATH = Path('.scratch/q5/select-material.py')
DATA_PATH = Path('.scratch/ggj-study/data/games.csv')
SENTENCE_COUNT = 9
# 到 2026-12-26 为止的记录：第一次判断 12 个 pitch，其中 1 个 weak
FIRST_WORDS = 12
FIRST_WEAK = 1

spec = importlib.util.spec_from_file_location('select_rules', MODULE_PATH)
rules = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rules)

csv.field_size_limit(sys.maxsize)
with DATA_PATH.open(newline='', encoding='utf-8') as data_file:
    rows = list(csv.DictReader(data_file))

site_names = [name for _, _, names in rules.AWARDED_BY_SITE for name in names]
for label, names in (('site-announced', site_names), ('self-reported', rules.SELF_REPORTED_AWARDED)):
    matches = [[row for row in rows if rules.normalise(row['name']) == rules.normalise(name)] for name in names]
    single = [found[0] for found in matches if len(found) == 1]
    usable = [row['name'] for row in single if rules.is_usable(row['about'])]
    print(f'{label}: {len(names)} names, one entry only {len(single)}, of those with usable English text {len(usable)}: {usable}')

for weak in (1, 2, 3):
    for recalled in (3, 4, 5):
        chance = math.comb(SENTENCE_COUNT - weak, recalled) / math.comb(SENTENCE_COUNT, recalled)
        print(f'weak {weak}, recalled {recalled}: no weak one recalled by chance {chance:.0%}')

print(f'three of three weak at the recorded rate: {(FIRST_WEAK / FIRST_WORDS) ** 3:.3%}; at a rate of one in three: {(1 / 3) ** 3:.1%}')
