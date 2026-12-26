import sys

import pandas as pd

# 参数：games.csv 与 awarded.txt（RESEARCH.md 里四十二行 awarded games 的表格行）
games = pd.read_csv(sys.argv[1])
rows = [line.split("|")[1:-1] for line in open(sys.argv[2], encoding="utf-8") if line.startswith("|")]

games["about"] = games["about"].fillna("")
games["key"] = games["name"].fillna("").str.strip().str.casefold()
with_text = games[games["about"].str.len() > 0]
lengths = with_text["about"].str.len()
for year, group in lengths.groupby(with_text["year"]):
    print(year, "median", group.median(), "share of 400 or more", round(100 * (group >= 400).mean(), 1))

ALIASES = {"S.A.M. (Spirit, Animal, Machine)": "S.A.M."}
for cells in rows:
    name, award = cells[0].strip(), cells[1].strip()
    kind = "own" if "(own)" in award else "site"
    found = games[games["key"] == ALIASES.get(name, name).casefold()]
    if found.empty:
        print(kind, "|", name, "| not in the data")
    for _, entry in found.iterrows():
        text = entry["about"]
        print(kind, "|", name, "|", entry["year"], "|", entry["url"].rsplit("/", 1)[-1], "|", len(text), "|", text.count(" the "), "|", " ".join(text.split())[:80])
