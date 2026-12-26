import csv
import hashlib
import json
import re
import sys
from pathlib import Path

# Q5 的材料：六个由 jam site 公布了 award 的 game，各配一个同年、没有 award 的 entry。
# 规则在看到任何文字之前定好，这个脚本只执行规则；key 只写在 OUT_DIR 里

DATA_PATH = Path('.scratch/ggj-study/data/games.csv')
OUT_DIR = Path('.scratch/q5')
ORDER_SALT = 'q5-2026-12-26|'
SMALLEST_TEXT_LENGTH = 400
LARGEST_TEXT_LENGTH = 2500
# unawarded entry 的文字长度与 awarded game 的相差不超过四分之一
LENGTH_TOLERANCE = 0.25
# 文字里 " the " 至少出现三次，才算英文的介绍
SMALLEST_THE_COUNT = 3
# 介绍里自己提到 award 的 entry 不进入 unawarded 一组
AWARD_WORDS = ('award', 'winner', 'won ', 'prize', '1st place', 'best ')
NAME_MARK = '[the game]'

# 每个 site 一个 game：按 docs/ggj-2027/RESEARCH.md 表格里的顺序，取第一个文字可用的
AWARDED_BY_SITE = [
    ('NYU', '2026', [
        "Help! I glued my hands to my keyboard and my Boss doesn't know that I'm a Lizard",
        'Chromask', 'Ink it Through!', 'Inspector Mode', 'Reprehensible',
        'Madness Overdrive: Masquerade ∞ Sin', 'Benoit Bark!',
    ]),
    ('Bremen', '2026', ['Maske kann auch geil sein', 'My Attack Survivor Kitten', 'Masker Raider']),
    ('Skopje', '2026', ['S.A.M. (Spirit, Animal, Machine)', 'Masked Descent', 'Mask of Life', "Dalewood's Masquerade"]),
    ('Malta', '2026', ['Ballroom Break-in']),
    ('Antwerp', '2026', ['Who is the Batman?!']),
    ('Saskatoon', '2025', [
        'Recursion', 'OctoSmasher', 'Bubbles and The Fury', "Merlin's Bubble Trouble", 'Bupole', 'Búbblèr',
    ]),
]
# award 只写在 entry 自己的介绍里的 game：它们同样不进入 unawarded 一组
SELF_REPORTED_AWARDED = [
    "C.L.O.N.I. - You're doing Great", 'One Man Show', 'Theater Setting', 'Face It', 'Unmasked',
    'Rusted Gauntlets', 'Almost the Best Detective', 'you belong here', 'Blub Blub Bubble', 'CleanMa',
    'DISS.CO', '泡泡人', 'Soda Shooter', 'Super Sumo Bubble Battle', 'Bubble Bash',
    'Bubbling through the sky', 'Drawn Apart', 'Clash of Clowns: Please the King!', 'COMEDieval', 'HAPPY NATION',
]


def normalise(name):
    return name.casefold().strip()


def is_usable(text):
    return (
        SMALLEST_TEXT_LENGTH <= len(text) <= LARGEST_TEXT_LENGTH
        and text.casefold().count(' the ') >= SMALLEST_THE_COUNT
    )


def digest(value):
    return hashlib.sha256(value.encode('utf-8')).hexdigest()


def without_name(text, name):
    # 名字是固定的字符串，不是 pattern
    return re.sub(re.escape(name), NAME_MARK, text, flags=re.IGNORECASE)


def main():
    csv.field_size_limit(sys.maxsize)
    with DATA_PATH.open(newline='', encoding='utf-8') as data_file:
        rows = list(csv.DictReader(data_file))

    awarded_names = {normalise(name) for _, _, names in AWARDED_BY_SITE for name in names}
    awarded_names |= {normalise(name) for name in SELF_REPORTED_AWARDED}

    picks = []
    used_urls = set()
    for site, year, names in AWARDED_BY_SITE:
        chosen = None
        for name in names:
            matches = [row for row in rows if row['year'] == year and normalise(row['name']) == normalise(name)]
            if not matches:
                continue
            row = max(matches, key=lambda match: len(match['about']))
            if is_usable(row['about']):
                chosen = row
                break
        assert chosen is not None, f'no game of {site} has a usable text'
        picks.append({'group': 'awarded', 'site': site, 'row': chosen})
        used_urls.add(chosen['url'])

    for pick in list(picks):
        awarded_row = pick['row']
        awarded_length = len(awarded_row['about'])
        candidates = [
            row for row in rows
            if row['year'] == awarded_row['year']
            and normalise(row['name']) not in awarded_names
            and row['url'] not in used_urls
            and is_usable(row['about'])
            and abs(len(row['about']) - awarded_length) <= LENGTH_TOLERANCE * awarded_length
            and not any(word in row['about'].casefold() for word in AWARD_WORDS)
        ]
        assert candidates, f'no unawarded entry matches {awarded_row["name"]}'
        # 在候选里取 URL 的 SHA-256 最小的一个：与内容无关的固定取法
        match = min(candidates, key=lambda row: digest(row['url']))
        picks.append({'group': 'unawarded', 'site': f'match of {pick["site"]}', 'row': match, 'candidates': len(candidates)})
        used_urls.add(match['url'])

    picks.sort(key=lambda pick: digest(ORDER_SALT + pick['row']['url']))

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    key = []
    entries = []
    for index, pick in enumerate(picks, start=1):
        entry_id = f'E{index:02d}'
        row = pick['row']
        text = without_name(row['about'], row['name']).strip()
        key.append({
            'id': entry_id, 'group': pick['group'], 'site': pick['site'], 'name': row['name'],
            'year': row['year'], 'url': row['url'], 'text_length': len(row['about']),
            'candidates': pick.get('candidates'),
        })
        entries.append({'id': entry_id, 'year': row['year'], 'theme': row['theme'], 'text': text})

    (OUT_DIR / 'key.json').write_text(json.dumps(key, ensure_ascii=False, indent=2), encoding='utf-8')
    (OUT_DIR / 'material.json').write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding='utf-8')
    blocks = [f'=== {entry["id"]} · {entry["year"]} · theme "{entry["theme"]}" ===\n{entry["text"]}' for entry in entries]
    (OUT_DIR / 'entries.txt').write_text('\n\n'.join(blocks) + '\n', encoding='utf-8')

    print(f'rows read: {len(rows)}')
    for record in key:
        print(f'{record["id"]} {record["group"]:9} {record["year"]} length {record["text_length"]:5} {record["site"]}: {record["name"]}')
    print(f'entries.txt: {(OUT_DIR / "entries.txt").stat().st_size} bytes')


if __name__ == '__main__':
    main()
