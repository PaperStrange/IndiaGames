import datetime
import pathlib
import sys
import urllib.request

from bs4 import BeautifulSoup

# 用法: page_text.py <slug> <address> [css selector]
# 把一个公开页面的全部可读文字存进 sources/，以便整页阅读。
slug, address = sys.argv[1], sys.argv[2]
selector = sys.argv[3] if len(sys.argv) > 3 else "body"
with urllib.request.urlopen(address, timeout=60) as response:
    page = BeautifulSoup(response.read().decode("utf-8"), "html.parser")
for hidden in page(["script", "style", "noscript", "svg"]):
    hidden.extract()
blocks = [part.get_text("\n", strip=True) for part in page.select(selector)]
read_at = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
target = pathlib.Path(__file__).parent / "sources" / f"page-{slug}.txt"
target.write_text(f"SOURCE {address}\nREAD {read_at}\n\n" + "\n\n".join(blocks), encoding="utf-8")
print(target.name, sum(len(block.split()) for block in blocks), "words", len(blocks), "blocks")
