import json
import sys

transcript_path = sys.argv[1]
phrase = sys.argv[2]
window_chars = int(sys.argv[3])

# 每个事件一行；只打印第一次出现位置前后的片段
with open(transcript_path, encoding="utf-8") as transcript_file:
    for line_number, line in enumerate(transcript_file, start=1):
        position = line.find(phrase)
        if position < 0:
            continue
        record = json.loads(line)
        start = max(0, position - window_chars)
        end = position + len(phrase) + window_chars
        print(f"--- line {line_number} | {record.get('timestamp', '')} | {record.get('type', '')}")
        print(line[start:end])
