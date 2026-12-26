import json
import sys

# 用法：python3 print-results.py <journal.jsonl>
# 逐条打印 workflow journal 里每个 agent 的 result，label 取自对应的 started 记录
journal_path = sys.argv[1]
labels = {}

with open(journal_path, encoding="utf-8") as journal_file:
    for line in journal_file:
        record = json.loads(line)
        if record["type"] == "started":
            labels[record["agentId"]] = record["label"]
        if record["type"] == "result":
            print(f"=== {labels[record['agentId']]} ===")
            print(json.dumps(record["result"], indent=1, ensure_ascii=False))
