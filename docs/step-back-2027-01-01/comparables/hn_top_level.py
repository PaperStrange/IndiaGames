import json
import sys
import urllib.request

from bs4 import BeautifulSoup

# 用法: hn_top_level.py <story id>
# 打印一条 Hacker News 讨论的全部第一层评论，连同每条评论的直接回复数。作者的名字不打印。
with urllib.request.urlopen(f"https://hn.algolia.com/api/v1/items/{sys.argv[1]}", timeout=60) as response:
    story = json.load(response)
print(f"SOURCE https://news.ycombinator.com/item?id={story['id']}")
print(f"ARTICLE {story.get('url')} | {story['title']} | points {story['points']}")
for comment in story["children"]:
    if comment.get("text"):
        text = " ".join(BeautifulSoup(comment["text"], "html.parser").get_text(" ").split())
        print(f"[{comment['id']} {comment['created_at'][:10]} replies={len(comment['children'])}] {text}\n")
