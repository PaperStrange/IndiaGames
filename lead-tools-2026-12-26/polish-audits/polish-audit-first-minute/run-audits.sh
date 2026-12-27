# 依次运行命令行给出的各个游戏的审计脚本；每个脚本的输出和退出码写入 out-<game-id>.log
cd /home/user/IndiaGames/.scratch/polish-audit-first-minute
for game in "$@"; do
  node "audit-$game.cjs" > "out-$game.log" 2>&1
  echo "exit $?" >> "out-$game.log"
done
