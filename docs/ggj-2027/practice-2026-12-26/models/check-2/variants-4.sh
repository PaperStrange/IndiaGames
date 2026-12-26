# 清单的其余部分，Act 已经由 final-*.txt 找到
cd "$(dirname "$0")" || exit 1
timeout 230 node measure.mjs '{}' '{}' dive-sure > list-original.txt &
timeout 230 node measure.mjs '{"isEverySplashPoint":true}' '{}' sure-careful > list-point.txt &
wait
