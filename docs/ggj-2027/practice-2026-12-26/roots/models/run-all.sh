cd "$(dirname "$0")"
for model in hammock ducklings slice; do
  echo "$model"
  node "$model.mjs"
done
date -u +%T
