import json
import sys

journal_path = sys.argv[1]
# 第二个参数可选：只打印该问题 id 的证据
evidence_question = sys.argv[2] if len(sys.argv) > 2 else None

labels = {}
results = []
with open(journal_path, encoding="utf-8") as journal_file:
    for line in journal_file:
        record = json.loads(line)
        if record["type"] == "started":
            labels[record["agentId"]] = record["label"]
        if record["type"] == "result":
            results.append((labels[record["agentId"]], record["result"]))

for label, result in results:
    if "answers" in result:
        for answer in result["answers"]:
            if evidence_question is None:
                print(f"[{label}] {answer['question']} | {answer['status']}")
                print(f"    {answer['finding']}")
                if answer.get("searched"):
                    print(f"    searched: {answer['searched']}")
            elif answer["question"] == evidence_question:
                for entry in answer["evidence"]:
                    print(f"{entry['where']} :: {entry['quote']}")
        if evidence_question is None and result.get("notes"):
            print(f"[{label}] notes: {result['notes']}")
    if "verdicts" in result and evidence_question is None:
        for verdict in result["verdicts"]:
            print(f"<{label}> {verdict['question']} | {verdict['verdict']}")
            print(f"    {verdict['reason']}")
            if verdict.get("correction"):
                print(f"    correction: {verdict['correction']}")
