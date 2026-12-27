import ast
import sys

import pandas as pd

# 2026 年各 jam site 公布的获奖作品：按 globalgamejam.org 页面地址的末段查找
AWARDED_SLUGS = {
    "help-i-glued-my-hands-my-keyboard-and-my-boss-doesnt-know-im-lizard-8": "NYU: Best Game of the Jam",
    "benoit-bark-6": "NYU: Outstanding Scent Experience; honorable mention Best Game",
    "inspector-mode-8": "NYU: Best Experiment",
    "reprehensible-0": "NYU: Best Visuals",
    "madness-overdrive-masquerade-sin-7": "NYU: Best Audio",
    "chromask-5": "NYU: Best Design",
    "ink-it-through-5": "NYU: Best Use of Theme",
    "mask-4-5": "NYU: honorable mention Best Experiment",
    "alienwear-9": "NYU: honorable mention Best Visuals",
    "granddaughter-clock-0": "NYU: honorable mention Best Audio",
    "progress-0": "NYU: honorable mention Best Design (Masked TD)",
    "lemony-fresh-literally-scented-edition-5": "NYU: honorable mention Scent",
    "maske-kann-auch-geil-sein-3": "Bremen: 1st",
    "my-attack-survivor-kitty-8": "Bremen: 2nd",
    "masker-raider-6": "Bremen: 3rd",
    "ballroom-break-7": "Malta: popular vote winner",
    "masquerade-exorcist-7": "Skopje: solo entry named in the report",
    "laconico-0": "Italy: Febucci pick",
    "patchball-0": "Italy: Febucci pick",
    "drop-dead-gorgeous-6": "Italy: Febucci pick",
    "maskede-monster-7": "Italy: Febucci pick",
    "dusk-5": "Italy: Febucci pick",
    "doppelponger-4": "Italy: Febucci pick",
    "layer-duels-9": "Italy: Febucci pick",
    "clash-masks-0": "Italy: Febucci pick",
    "maskhaton-4": "Italy: Febucci pick",
    "astrotoad-3": "Italy: Febucci pick",
    "clipping-mask-3": "Italy: Febucci pick",
}
# 报道里没有给出页面地址的获奖作品：按作品名查找
AWARDED_NAMES = {
    "skilamalink": "NYU: Audience Choice",
    "s.a.m": "Skopje: Best Game",
    "masked descent": "Skopje: Rising Star",
    "mask of life": "Skopje: Best Art",
    "dalewood": "Skopje: Epic Coding",
    "who is the batman": "Antwerp: Most Fun",
}

# 第一个参数是 games.csv 的路径
games = pd.read_csv(sys.argv[1])
latest = games[games["year"] == 2026].copy()
latest["slug"] = latest["url"].str.rsplit("/", n=1).str[-1]


def show(row, award):
    print("=" * 100)
    print(f"{row['name']}  [{award}]")
    print(row["url"])
    for column in ["platforms", "technologies", "tags", "diversifiers", "languages"]:
        print(f"  {column}: {', '.join(ast.literal_eval(row[column]))}")
    for column in ["executable", "source", "video"]:
        print(f"  {column}: {row[column]}")
    print(f"  about: {row['about']}")


for slug, award in AWARDED_SLUGS.items():
    matches = latest[latest["slug"] == slug]
    if matches.empty:
        print("=" * 100)
        print(f"NOT IN DATASET: {slug}  [{award}]")
    for _, row in matches.iterrows():
        show(row, award)

for fragment, award in AWARDED_NAMES.items():
    matches = latest[latest["name"].fillna("").str.lower().str.contains(fragment, regex=False)]
    if matches.empty:
        print("=" * 100)
        print(f"NOT IN DATASET: {fragment}  [{award}]")
    for _, row in matches.iterrows():
        show(row, award)
