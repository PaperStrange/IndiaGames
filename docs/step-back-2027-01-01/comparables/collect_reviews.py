import datetime
import pathlib
import sys
import time
import urllib.parse
import urllib.request

from bs4 import BeautifulSoup

# 用法: collect_reviews.py <appid> <slug> <positivereviews|negativereviews|reviews> <toprated|mostrecent> <pages>
# 读 Steam 社区公开的评价页，按页面自己的表单取下一页。作者的名字与账号不写进文件。
app_id, slug, kind, order, page_count = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5])
OUTPUT_FOLDER = pathlib.Path(__file__).parent / "sources"
OUTPUT_FOLDER.mkdir(exist_ok=True)


def fetch(address):
    with urllib.request.urlopen(address, timeout=40) as response:
        return BeautifulSoup(response.read().decode("utf-8"), "html.parser")


first_address = f"https://steamcommunity.com/app/{app_id}/{kind}/?browsefilter={order}&filterLanguage=english"
read_at = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
lines = [f"SOURCE {first_address}", f"READ {read_at}", ""]
page = fetch(first_address)
review_number = 0
for page_number in range(1, page_count + 1):
    for card in page.select(".apphub_Card"):
        review_number += 1
        body = card.select_one(".apphub_CardTextContent")
        posted = body.select_one(".date_posted").get_text(" ", strip=True)
        body.select_one(".date_posted").extract()
        hours = card.select_one(".hours")
        helpful = card.select_one(".found_helpful").find(string=True, recursive=False).strip()
        lines.append(f"[{review_number}] {card.select_one('.title').get_text(strip=True)} | "
                     f"{hours.get_text(strip=True) if hours else '? hrs'} | {posted} | {helpful}")
        lines.append(" ".join(body.get_text(" ", strip=True).split()))
        lines.append("")
    form = page.select_one("form[name^=MoreContentForm]")
    if page_number == page_count or form is None:
        break
    fields = [(field["name"], field["value"]) for field in form.select("input[name]")]
    time.sleep(1)
    page = fetch(f"{form['action']}?{urllib.parse.urlencode(fields)}")

target = OUTPUT_FOLDER / f"{slug}-{kind}-{order}.txt"
target.write_text("\n".join(lines), encoding="utf-8")
print(target.name, review_number, "reviews", sum(len(line.split()) for line in lines), "words")
