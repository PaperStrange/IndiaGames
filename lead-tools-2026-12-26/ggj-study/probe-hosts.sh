#!/usr/bin/env bash
# 探测几个 host 能否从当前环境访问：只读取 HTTP 状态码与响应大小
set -u

probe() {
  printf '%s  ' "$1"
  curl -sS -L -o /dev/null --max-time 40 -w '%{http_code} %{size_download} %{content_type}\n' "$1" || true
}

probe "https://storage-v4.globalgamejam.org/files/games/2026/28107/exec/ggj2026_rc.zip?VersionId=27eegl57zL8aedSnx5Y5mqUBAUzH6dcy"
probe "https://web.archive.org/web/2026/https://globalgamejam.org/news/global-game-jam-artificial-intelligence-policy"
probe "https://web.archive.org/web/2026/https://globalgamejam.org/faq"
probe "https://archive.org/wayback/available?url=globalgamejam.org/faq"
probe "https://itch.io/games/tag-ggj26"
probe "https://lorddeathunter.itch.io/sam"
