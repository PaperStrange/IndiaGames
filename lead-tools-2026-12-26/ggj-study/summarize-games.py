import ast
import sys
from urllib.parse import urlparse

import pandas as pd

LIST_COLUMNS = ["languages", "diversifiers", "platforms", "technologies", "tags"]
LINK_COLUMNS = ["video", "executable", "source"]
AI_TERMS = [
    "chatgpt", "gpt-", "claude", "copilot", "midjourney", "stable diffusion", "suno",
    "generative ai", "ai-generated", "ai generated", "gemini", "cursor", "llm",
]

# 第一个参数是 games.csv 的路径
games = pd.read_csv(sys.argv[1])
for column in LIST_COLUMNS:
    # 这些列保存的是 Python list 的字面量
    games[column] = games[column].map(ast.literal_eval)

years = sorted(games["year"].unique())


def share_table(column, top):
    # 每一年里，含有某个取值的 entry 占当年全部 entry 的百分比
    exploded = games[["year", column]].explode(column).dropna()
    counts = exploded.groupby(["year", column]).size().unstack("year", fill_value=0)
    totals = games.groupby("year").size()
    shares = (counts / totals * 100).round(1)
    order = counts[years[-1]].sort_values(ascending=False).head(top).index
    return counts.loc[order].join(shares.loc[order], rsuffix=" %")


print("== entries per year and theme ==")
print(games.groupby(["year", "theme"]).size())

print("\n== entries with a filled field, % of the year ==")
filled = pd.DataFrame({column: games[column].map(len) > 0 for column in LIST_COLUMNS})
for column in LINK_COLUMNS:
    filled[column] = games[column].notna()
filled["year"] = games["year"]
print((filled.groupby("year").mean() * 100).round(1))

for column, top in [("technologies", 30), ("platforms", 20), ("tags", 40), ("languages", 15)]:
    print(f"\n== {column}: entries and % of the year, ordered by {years[-1]} ==")
    print(share_table(column, top).to_string())

print("\n== diversifiers per year (top 30 of each year) ==")
for year in years:
    of_year = games[games["year"] == year]
    counts = of_year["diversifiers"].explode().dropna().value_counts().head(30)
    print(f"\n-- {year}: {len(of_year)} entries, {(of_year['diversifiers'].map(len) > 0).sum()} with a diversifier --")
    print(counts.to_string())

print("\n== entries that declare technologies: share by technology, among those entries ==")
declared = games[games["technologies"].map(len) > 0]
for year in years:
    of_year = declared[declared["year"] == year]
    counts = of_year["technologies"].explode().value_counts()
    print(f"\n-- {year}: {len(of_year)} entries declare a technology --")
    print((counts / len(of_year) * 100).round(1).head(15).to_string())

print("\n== entries that declare platforms: share with Web, among those entries ==")
with_platform = games[games["platforms"].map(len) > 0]
for year in years:
    of_year = with_platform[with_platform["year"] == year]
    web = of_year["platforms"].map(lambda platforms: any("web" in name.lower() for name in platforms))
    print(year, len(of_year), int(web.sum()), round(web.mean() * 100, 1))

print("\n== technologies of Web entries, latest year ==")
latest = games[games["year"] == years[-1]]
latest_web = latest[latest["platforms"].map(lambda platforms: any("web" in name.lower() for name in platforms))]
print(len(latest_web))
print(latest_web["technologies"].explode().value_counts().head(25).to_string())

print("\n== host of the executable link, latest year ==")
hosts = latest["executable"].dropna().map(lambda link: urlparse(link).netloc.lower())
print(hosts.value_counts().head(15).to_string())

print("\n== host of the source link, latest year ==")
hosts = latest["source"].dropna().map(lambda link: urlparse(link).netloc.lower())
print(hosts.value_counts().head(10).to_string())

print("\n== descriptions that mention an AI tool, per year ==")
about = games["about"].fillna("").str.lower()
mentions = pd.DataFrame({term: about.str.contains(term, regex=False) for term in AI_TERMS})
mentions["any"] = mentions.any(axis=1)
mentions["year"] = games["year"]
print(mentions.groupby("year").sum().to_string())

print("\n== length of the description in characters, per year ==")
print(games.assign(length=games["about"].fillna("").str.len()).groupby("year")["length"].describe().round(0).to_string())
