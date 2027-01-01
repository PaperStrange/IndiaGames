import json
import pathlib
from collections import defaultdict

# 由 coding.json 数出每一种理由与抱怨。P 与 R 合起来是 A 栏（最有用的好评与最新的评价），N 是 B 栏（最有用的差评）。
coding = json.loads((pathlib.Path(__file__).parent / "coding.json").read_text(encoding="utf-8"))
for kind in ("kind_1", "kind_2", "kind_3"):
    totals = defaultdict(lambda: [0, 0, []])
    sizes = [0, 0]
    for game, codes in coding[kind].items():
        sets = codes.pop("sets")
        sizes[0] += sets["P"] + sets["R"]
        sizes[1] += sets["N"]
        for code, numbers in codes.items():
            for letter, listed in numbers.items():
                assert len(listed) == len(set(listed)) and max(listed) <= sets[letter], (game, code, letter)
            first = len(numbers.get("P", [])) + len(numbers.get("R", []))
            second = len(numbers.get("N", []))
            totals[code][0] += first
            totals[code][1] += second
            totals[code][2].append(f"{game} {first}+{second}")
    print(f"\n{kind}: A = {sizes[0]} reviews, B = {sizes[1]} reviews")
    for code, (first, second, games) in sorted(totals.items(), key=lambda entry: -(entry[1][0] + entry[1][1])):
        print(f"  {code}: A {first}, B {second} | {', '.join(games)}")
