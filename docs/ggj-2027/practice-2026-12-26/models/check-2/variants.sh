# 同时测量几组规则的值，每组的输出写进自己的文件
cd "$(dirname "$0")" || exit 1
timeout 230 node measure.mjs > base.txt &
timeout 230 node measure.mjs '{"isEverySplashPoint":true,"pondDucks":0,"emptyRefillSeconds":2}' > repair-refill-2.txt &
timeout 230 node measure.mjs '{"isEverySplashPoint":true,"pondDucks":0,"emptyRefillSeconds":1.2}' > repair-refill-1.2.txt &
timeout 230 node measure.mjs '{"pondDucks":0,"emptyRefillSeconds":2}' > repair-free-accident.txt &
timeout 230 node measure.mjs '{"isEverySplashPoint":true}' > repair-point-only.txt &
timeout 230 node measure.mjs '{"isEverySplashPoint":true,"pondDucks":0,"emptyRefillSeconds":2,"creakSeconds":0.4}' > repair-creak.txt &
wait
