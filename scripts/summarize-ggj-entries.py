import argparse
import ast

import pandas as pd

# 输入：Hugging Face 上 FronkonGames/Global-Game-Jam-Dataset 的 games.csv（每行是一个 jam entry）
# 输出：docs/ggj-2027/RESEARCH.md 引用的全部统计数字

LIST_COLUMNS = ["languages", "diversifiers", "platforms", "technologies", "tags"]
LINK_COLUMNS = ["video", "executable", "source"]
# 作品介绍里点名 AI 工具的写法；"cursor"、"gemini" 另有常见含义，所以统计结果是上限
AI_TERMS = [
    "chatgpt", "claude", "copilot", "midjourney", "stable diffusion", "suno",
    "generative ai", "ai-generated", "ai generated", "gemini", "cursor", "llm",
]
SIMPLIFIED_CHINESE = "Chinese, Simplified (简体中文)"

parser = argparse.ArgumentParser()
parser.add_argument("games_csv")
arguments = parser.parse_args()

games = pd.read_csv(arguments.games_csv)
for column in LIST_COLUMNS:
    # 这些列保存的是 Python list 的字面量；同一个 entry 里重复出现的取值只计算一次
    games[column] = games[column].map(ast.literal_eval).map(lambda values: list(dict.fromkeys(values)))

years = sorted(games["year"].unique())
latest_year = years[-1]


def print_section(title):
    print(f"\n== {title} ==")


def count_by_year(column, top):
    # 行：某一列的取值；列：年份；按最新一年的数量排序
    exploded = games[["year", column]].explode(column).dropna()
    counts = exploded.groupby([column, "year"]).size().unstack("year", fill_value=0)
    return counts.sort_values(latest_year, ascending=False).head(top)


def share_among_declaring(column, top):
    # 只在填写了该列的 entry 之中计算百分比
    declaring = games[games[column].map(len) > 0]
    totals = declaring.groupby("year").size()
    exploded = declaring[["year", column]].explode(column)
    counts = exploded.groupby([column, "year"]).size().unstack("year", fill_value=0)
    shares = (counts / totals * 100).round(1)
    return totals, shares.sort_values(latest_year, ascending=False).head(top)


print_section("entries per year and theme")
print(games.groupby(["year", "theme"]).size().to_string())
print(f"all years: {len(games)}")

print_section("entries with a filled field, % of the year")
filled = pd.DataFrame({column: games[column].map(len) > 0 for column in LIST_COLUMNS})
for column in LINK_COLUMNS:
    filled[column] = games[column].notna()
filled["year"] = games["year"]
print((filled.groupby("year").mean() * 100).round(1).to_string())

for column in ["technologies", "platforms"]:
    totals, shares = share_among_declaring(column, 12)
    print_section(f"{column}: entries that declare one, and % among them")
    print(totals.to_string())
    print(shares.to_string())

print_section("Web entries")
for year in years:
    of_year = games[games["year"] == year]
    web = of_year[of_year["platforms"].map(lambda names: "Web" in names)]
    web_only = web[web["platforms"].map(len) == 1]
    without_technology = web[web["technologies"].map(len) == 0]
    print(f"{year}: web={len(web)} web_only={len(web_only)} web_without_declared_technology={len(without_technology)}")
latest = games[games["year"] == latest_year]
latest_web = latest[latest["platforms"].map(lambda names: "Web" in names)]
print(f"technologies of Web entries in {latest_year}:")
print(latest_web["technologies"].explode().value_counts().head(8).to_string())

print_section("tags: entries per year and % of all entries of the year")
tag_counts = count_by_year("tags", 14)
print(tag_counts.to_string())
print((tag_counts / games.groupby("year").size() * 100).round(1).to_string())

print_section("languages: entries per year")
print(count_by_year("languages", 12).to_string())

print_section(f"diversifiers in {latest_year}")
with_diversifier = int((latest["diversifiers"].map(len) > 0).sum())
print(f"{with_diversifier} of {len(latest)} entries chose at least one")
print(latest["diversifiers"].explode().dropna().value_counts().to_string())

print_section(f"entries of {latest_year} that list Simplified Chinese")
chinese = latest[latest["languages"].map(lambda names: SIMPLIFIED_CHINESE in names)]
print(len(chinese))
for column in ["technologies", "platforms", "tags"]:
    print(f"-- {column} --")
    print(chinese[column].explode().value_counts().head(6).to_string())

print_section("descriptions that name an AI tool (upper bound)")
about = games["about"].fillna("").str.lower()
mentions = pd.concat([about.str.contains(term, regex=False) for term in AI_TERMS], axis=1).any(axis=1)
print(pd.DataFrame({"year": games["year"], "mentions": mentions}).groupby("year")["mentions"].agg(["sum", "count"]).to_string())
