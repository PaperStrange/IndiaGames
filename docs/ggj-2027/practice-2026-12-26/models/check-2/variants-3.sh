# 加上 sure 打法以后的原文规则，以及三组修改
cd "$(dirname "$0")" || exit 1
timeout 210 node measure.mjs > final-original.txt &
timeout 210 node measure.mjs '{"isEverySplashPoint":true}' > final-point.txt &
timeout 210 node measure.mjs '{"isEverySplashPoint":true,"isRestShared":true}' > final-point-shared-rest.txt &
timeout 210 node measure.mjs '{"isEverySplashPoint":true,"isRestShared":true,"restSeconds":0.8}' > final-point-shared-rest-0.8.txt &
wait
