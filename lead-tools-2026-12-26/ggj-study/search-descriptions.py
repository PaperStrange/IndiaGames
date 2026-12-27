import ast
import sys

import pandas as pd

# 参数：games.csv 的路径、正则表达式、每条介绍最多显示的字符数
csv_path, pattern, limit = sys.argv[1], sys.argv[2], int(sys.argv[3])

games = pd.read_csv(csv_path)
about = games["about"].fillna("")
matches = games[about.str.contains(pattern, case=False, regex=True)]
print(f"{len(matches)} entries match {pattern!r}")
print(matches.groupby("year").size().to_string())

for _, row in matches.sort_values(["year", "name"]).iterrows():
    print("-" * 100)
    print(f"{row['year']}  {row['name']}")
    print(f"  {row['url']}")
    for column in ["platforms", "technologies", "tags"]:
        print(f"  {column}: {', '.join(ast.literal_eval(row[column]))}")
    print(f"  about: {row['about'][:limit]}")
