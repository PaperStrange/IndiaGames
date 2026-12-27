import ast
import sys

import pandas as pd

LIST_COLUMNS = ["languages", "diversifiers", "platforms", "technologies", "tags"]
# 作品介绍里自述获奖的常见写法
AWARD_PATTERN = (
    r"winner of|won the|won best|won 1st|won first|1st place|first place|2nd place|second place|3rd place|"
    r"award winner|awarded|audience choice|people'?s choice|best game|jury|"
    r"获奖|最佳|冠军|一等奖|二等奖|三等奖|人气奖|受賞|最優秀|ganador|premio|gewinner|lauréat"
)

# 第一个参数是 games.csv 的路径
games = pd.read_csv(sys.argv[1])
for column in LIST_COLUMNS:
    games[column] = games[column].map(ast.literal_eval)

about = games["about"].fillna("")
awarded = games[about.str.contains(AWARD_PATTERN, case=False, regex=True)]
print(f"entries whose description matches an award phrase: {len(awarded)}")
print(awarded.groupby("year").size())

for _, row in awarded.sort_values(["year", "name"]).iterrows():
    print("-" * 100)
    print(f"{row['year']}  {row['name']}")
    print(f"  {row['url']}")
    for column in ["platforms", "technologies", "tags", "languages"]:
        print(f"  {column}: {', '.join(row[column])}")
    print(f"  about: {row['about'][:700]}")

print("\n" + "=" * 100)
print("entries of the latest year whose languages include Simplified Chinese")
latest = games[games["year"] == games["year"].max()]
chinese = latest[latest["languages"].map(lambda names: any("简体中文" in name for name in names))]
print(len(chinese))
for column in ["technologies", "platforms", "tags", "diversifiers"]:
    print(f"\n-- {column} --")
    print(chinese[column].explode().value_counts().head(15).to_string())
