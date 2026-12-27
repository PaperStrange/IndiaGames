import ast
import sys

import pandas as pd

# 第一个参数是 games.csv 的路径
games = pd.read_csv(sys.argv[1])
for column in ["platforms", "technologies"]:
    games[column] = games[column].map(ast.literal_eval)

for year in sorted(games["year"].unique()):
    of_year = games[games["year"] == year]
    web = of_year[of_year["platforms"].map(lambda names: "Web" in names)]
    web_only = web[web["platforms"].map(len) == 1]
    without_technology = web[web["technologies"].map(len) == 0]
    windows = of_year[of_year["platforms"].map(lambda names: "MS Windows" in names)]
    with_platform = of_year[of_year["platforms"].map(len) > 0]
    print(
        year,
        f"entries={len(of_year)}",
        f"with_platform={len(with_platform)}",
        f"windows={len(windows)}",
        f"web={len(web)}",
        f"web_only={len(web_only)}",
        f"web_without_declared_technology={len(without_technology)}",
    )
