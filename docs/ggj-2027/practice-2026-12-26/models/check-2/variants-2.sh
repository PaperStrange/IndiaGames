# 每次落水都给对手一分，同时测量空车顶多少秒后跳上一只鸭子
cd "$(dirname "$0")" || exit 1
timeout 200 node measure.mjs '{"isEverySplashPoint":true,"emptyRefillSeconds":4}' > repair-point-refill-4.txt &
timeout 200 node measure.mjs '{"isEverySplashPoint":true,"emptyRefillSeconds":6}' > repair-point-refill-6.txt &
wait
