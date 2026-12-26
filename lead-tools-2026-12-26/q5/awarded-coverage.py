import csv
import importlib.util
import math
import sys
import unicodedata
from pathlib import Path

# 42 个 awarded game 里有多少在数据里（名字放宽比较），以及 paired forced choice 需要的正确数

MODULE_PATH = Path('.scratch/q5/select-material.py')
DATA_PATH = Path('.scratch/ggj-study/data/games.csv')
YEAR_2025_SELF_REPORTED = {
    'Blub Blub Bubble', 'CleanMa', 'DISS.CO', '泡泡人', 'Soda Shooter',
    'Super Sumo Bubble Battle', 'Bubble Bash', 'Bubbling through the sky',
}
YEAR_2024_SELF_REPORTED = {
    'Drawn Apart', 'Clash of Clowns: Please the King!', 'COMEDieval', 'HAPPY NATION',
}

spec = importlib.util.spec_from_file_location('select_rules', MODULE_PATH)
rules = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rules)


def letters_only(name):
    # 去掉重音、标点和空格，只比较字母与数字
    decomposed = unicodedata.normalize('NFKD', name.casefold())
    return ''.join(character for character in decomposed if character.isalnum())


def smallest_significant_count(pair_count, level=0.05):
    for correct in range(pair_count + 1):
        tail = sum(math.comb(pair_count, k) for k in range(correct, pair_count + 1)) / 2 ** pair_count
        if tail <= level:
            return correct
    raise ValueError(pair_count)


def power(pair_count, threshold, true_rate):
    return sum(
        math.comb(pair_count, k) * true_rate ** k * (1 - true_rate) ** (pair_count - k)
        for k in range(threshold, pair_count + 1)
    )


csv.field_size_limit(sys.maxsize)
with DATA_PATH.open(newline='', encoding='utf-8') as data_file:
    rows = list(csv.DictReader(data_file))

awarded = [(name, year, 'site') for _, year, names in rules.AWARDED_BY_SITE for name in names]
for name in rules.SELF_REPORTED_AWARDED:
    year = '2025' if name in YEAR_2025_SELF_REPORTED else '2024' if name in YEAR_2024_SELF_REPORTED else '2026'
    awarded.append((name, year, 'own'))

lengths = {'site': [], 'own': []}
for name, year, source in awarded:
    target = letters_only(name)
    exact = [row for row in rows if row['year'] == year and letters_only(row['name']) == target]
    near = [
        row for row in rows
        if row['year'] == year and row not in exact and len(target) > 5
        and (target in letters_only(row['name']) or (len(letters_only(row['name'])) > 7 and letters_only(row['name']) in target))
    ]
    longest = max((len(row['about']) for row in exact), default=None)
    if longest is not None:
        lengths[source].append(longest)
    print(f'{source:4} {year} exact {len(exact)} longest {longest} {name} | near: {[row["name"] for row in near][:4]}')

for source, values in lengths.items():
    print(source, 'in the data', len(values), '400 or more', sum(v >= 400 for v in values), '150 or more', sum(v >= 150 for v in values))

for pair_count in (17, 20, 30, 37, 42):
    threshold = smallest_significant_count(pair_count)
    print(f'{pair_count} pairs: {threshold} correct needed; power at 60%, 65%, 70%, 75%:',
          ' '.join(f'{power(pair_count, threshold, rate):.0%}' for rate in (0.60, 0.65, 0.70, 0.75)))
