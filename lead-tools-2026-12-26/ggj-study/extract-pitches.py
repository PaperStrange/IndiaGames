import json
import sys

# 参数：session 记录（JSON Lines）的路径、要查找的文字、输出文件所在的文件夹
record_path, needle, output_folder = sys.argv[1], sys.argv[2], sys.argv[3]


def texts(node):
    # 逐层取出记录里的所有字符串
    if isinstance(node, str):
        yield node
    elif isinstance(node, list):
        for item in node:
            yield from texts(item)
    elif isinstance(node, dict):
        for value in node.values():
            yield from texts(value)


found = {}
with open(record_path, encoding="utf-8") as record:
    for line in record:
        for text in texts(json.loads(line)):
            if needle in text:
                found[text] = None

for index, text in enumerate(sorted(found, key=len)):
    path = f"{output_folder}/pitch-source-{index}.txt"
    with open(path, "w", encoding="utf-8") as output:
        output.write(text)
    print(index, len(text), text[:120].replace("\n", " "))
