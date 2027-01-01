import json
import sys
import time
import urllib.parse
import urllib.request

from bs4 import BeautifulSoup

RESULTS_PER_TERM = 2


def fetch(address):
    request = urllib.request.Request(address, headers={"Cookie": "birthtime=0; lastagecheckage=1-0-1990; wants_mature_content=1"})
    with urllib.request.urlopen(request, timeout=40) as response:
        return response.read().decode("utf-8")


# 按名称在 Steam 商店搜索，并从商店页读出评价概况、发售日、标签与价格。
for term in sys.argv[1:]:
    query = urllib.parse.urlencode({"term": term, "l": "english", "cc": "US"})
    items = json.loads(fetch(f"https://store.steampowered.com/api/storesearch/?{query}"))["items"]
    for item in items[:RESULTS_PER_TERM]:
        page = BeautifulSoup(fetch(f"https://store.steampowered.com/app/{item['id']}/?l=english&cc=US"), "html.parser")
        summaries = [" ".join(row.get_text(" ", strip=True).split()) for row in page.select(".user_reviews_summary_row")]
        release = page.select_one(".release_date .date")
        tags = [tag.get_text(strip=True) for tag in page.select(".glance_tags.popular_tags a")][:10]
        price = item.get("price", {}).get("final")
        print(f"{term} | {item['id']} {item['name']} | price {price} | {release.get_text() if release else '?'} | {summaries} | {tags}")
        time.sleep(0.4)
