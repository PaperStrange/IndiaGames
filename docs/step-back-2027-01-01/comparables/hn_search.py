import html
import json
import sys
import urllib.parse
import urllib.request

from bs4 import BeautifulSoup

# 用法: hn_search.py comment|story "<words>" [hits]  或  hn_search.py item <id>
# 读 Hacker News 的公开搜索接口。作者的名字不打印。
API = "https://hn.algolia.com/api/v1"


def fetch(address):
    with urllib.request.urlopen(address, timeout=40) as response:
        return json.load(response)


def plain(text):
    return " ".join(BeautifulSoup(html.unescape(text or ""), "html.parser").get_text(" ").split())


def print_tree(item, depth):
    if item.get("text") or item.get("title"):
        print(f"{'-' * depth}[{item['id']} {item['created_at'][:10]}] {item.get('title') or ''} {item.get('url') or ''} {plain(item.get('text'))}")
    for child in item["children"]:
        print_tree(child, depth + 1)


mode, words = sys.argv[1], sys.argv[2]
if mode == "item":
    print_tree(fetch(f"{API}/items/{words}"), 0)
else:
    hits = sys.argv[3] if len(sys.argv) > 3 else "30"
    query = urllib.parse.urlencode({"query": words, "tags": mode, "hitsPerPage": hits})
    for hit in fetch(f"{API}/search_by_date?{query}")["hits"]:
        title = hit.get("title") or hit.get("story_title")
        print(f"[{hit['objectID']} {hit['created_at'][:10]} points={hit.get('points')} comments={hit.get('num_comments')}] {title} :: "
              f"{plain(hit.get('comment_text') or hit.get('story_text'))[:700]}")
