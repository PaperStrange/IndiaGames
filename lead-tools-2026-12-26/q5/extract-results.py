import json
from pathlib import Path

# 把 workflow journal 里三个 agent 的结果各写成一个易读的文本文件

JOURNAL_PATH = Path('/root/.claude/projects/-home-user-IndiaGames/341a860b-1e94-518f-a3c0-f91a25f31ce3/subagents/workflows/wf_43ee612f-f9f/journal.jsonl')
OUT_DIR = Path('/home/user/IndiaGames/.scratch/q5-challenge')

results = []
with JOURNAL_PATH.open(encoding='utf-8') as journal:
    for line in journal:
        record = json.loads(line)
        if record.get('type') == 'result':
            results.append(record)

print(f'results in the journal: {len(results)}')
for index, record in enumerate(results, start=1):
    value = record.get('result', record.get('value'))
    assert isinstance(value, dict), f'result {index} is not an object: {list(record)}'
    lines = [
        f'holds: {value["holds"]}',
        '',
        f'strongest objection: {value["strongest_objection"]}',
        '',
    ]
    for number, finding in enumerate(value['findings'], start=1):
        lines += [
            f'{number}. CLAIM: {finding["claim"]}',
            f'   EVIDENCE: {finding["evidence"]}',
            f'   CONSEQUENCE: {finding["consequence"]}',
            '',
        ]
    lines += [f'proposed change: {value["proposed_change"]}', '']
    out_path = OUT_DIR / f'result-{index}.txt'
    out_path.write_text('\n'.join(lines), encoding='utf-8')
    print(f'{out_path.name}: {value["holds"]}, {len(value["findings"])} findings, {out_path.stat().st_size} bytes')
