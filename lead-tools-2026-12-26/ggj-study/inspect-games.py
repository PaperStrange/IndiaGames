import sys

import pandas as pd

# 第一个参数是 games.csv 的路径
games = pd.read_csv(sys.argv[1])

print(games.shape)
print(games.dtypes)
print(games["year"].value_counts().sort_index())

# 多值列的原始写法（用来确认分隔符）
for column in ["languages", "diversifiers", "platforms", "technologies", "tags"]:
    print(f"\n== {column} ==")
    print(games[column].dropna().sample(8, random_state=7).to_string(index=False))

print("\n== missing values per column ==")
print(games.isna().sum())
