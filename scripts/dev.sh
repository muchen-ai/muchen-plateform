#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for tool in docker python3 java mvn curl; do
  command -v "$tool" >/dev/null || { echo "缺少 $tool，请查看 README" >&2; exit 1; }
done
docker compose version >/dev/null
docker info >/dev/null 2>&1 || { echo "请先启动 Docker" >&2; exit 1; }
if [[ -f project.json && ! -f .env ]]; then
  python3 scripts/init_project.py
fi
compose=(docker compose -f docker-compose.local.yml)
"${compose[@]}" config --quiet
python3 scripts/baseline.py --check
(cd muchen-server && mvn -B -pl :muchen-server -am package -DskipTests)
"${compose[@]}" up -d --build mysql redis muchen-server
api="http://$("${compose[@]}" port muchen-server 48080)"
for ((i=0; i<150; i++)); do
  if curl --noproxy '*' -fs --max-time 4 "$api/app-api/app/config" |
     python3 -c 'import json,sys; r=json.load(sys.stdin); sys.exit(0 if r["code"]==0 and r["data"]["name"] else 1)' 2>/dev/null; then
    echo "接口就绪 $api/app-api/app/config"
    break
  fi
  sleep 2
done
if (( i == 150 )); then
  echo '接口未就绪，请查看 docker compose -f docker-compose.local.yml logs --tail=80 muchen-server' >&2
  exit 1
fi
[[ "${1:-}" == "--server-only" ]] && exit 0
for dir in muchen-admin-front muchen-app; do
  (cd "$dir" && corepack pnpm install --frozen-lockfile)
done
(cd muchen-admin-front && exec corepack pnpm dev) &
admin=$!
trap 'kill "$admin" 2>/dev/null || true' EXIT
(cd muchen-app && exec corepack pnpm dev:h5)
