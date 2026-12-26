import csv
import statistics
import sys
from pathlib import Path

# 每一年 entry 介绍文字的长度：中位数，以及达到 400 与 800 个字符的份额

DATA_PATH = Path('.scratch/ggj-study/data/games.csv')

csv.field_size_limit(sys.maxsize)
with DATA_PATH.open(newline='', encoding='utf-8') as data_file:
    rows = list(csv.DictReader(data_file))

for year in sorted({row['year'] for row in rows}):
    lengths = [len(row['about']) for row in rows if row['year'] == year]
    with_text = [length for length in lengths if length > 0]
    share_400 = sum(length >= 400 for length in lengths) / len(lengths)
    share_800 = sum(length >= 800 for length in lengths) / len(lengths)
    print(f'{year}: {len(lengths)} entries, {len(with_text)} with a text, median length of those {statistics.median(with_text):.0f}, '
          f'400 or more: {share_400:.0%}, 800 or more: {share_800:.0%}')
