#!/usr/bin/env bash
# Use fresh project-scoped volumes only. No customer database is accepted.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ ! -e .env ]] || { echo "请在没有本地配置的干净副本运行" >&2; exit 1; }
export COMPOSE_PROJECT_NAME="muchen-ci-$RANDOM-$$"
export MYSQL_ROOT_PASSWORD="$(openssl rand -hex 16)"
export MYSQL_DATABASE=muchen_ci
export API_BASE_URL=http://127.0.0.1:48080
export API_PORT=48080 FEEDBACK_ENABLED=true
compose=(docker compose -f docker-compose.local.yml)
cleanup() {
  "${compose[@]}" down -v
}
trap cleanup EXIT
query() {
  "${compose[@]}" exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --default-character-set=utf8mb4 -uroot -N "$MYSQL_DATABASE"'
}
wait_api() {
  for ((i=0; i<120; i++)); do
    if curl -fs --max-time 5 http://127.0.0.1:48080/app-api/app/config | grep -q '"code":0'; then return; fi
    sleep 2
  done
  "${compose[@]}" logs --tail 60 muchen-server
  exit 1
}
"${compose[@]}" up -d --wait mysql redis
[[ $(query <<< "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()") == 67 ]]
query < scripts/test_members.sql
query <<< "UPDATE app_config SET name='升级保留' WHERE id=1; UPDATE app_decorate_template SET name='客户装修' WHERE id=1;"
"${compose[@]}" up -d --build muchen-server
wait_api
curl -fsS -D - -o /dev/null "$API_BASE_URL/app-api/app/config" | grep -i '^trace-id: .'
python3 scripts/test_api.py
"${compose[@]}" restart muchen-server
wait_api
[[ $(query <<< 'SELECT name FROM app_config WHERE id=1') == 升级保留 ]]
[[ $(query <<< 'SELECT name FROM app_decorate_template WHERE id=1') == 客户装修 ]]
[[ $(query <<< "SELECT COUNT(*) FROM system_menu WHERE component='feedback/index'") == 1 ]]
[[ $(query <<< "SELECT COUNT(*) FROM flyway_schema_history WHERE success=1 AND type='SQL'") -ge 2 ]]
