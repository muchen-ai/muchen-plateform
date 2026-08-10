#!/usr/bin/env bash
set -euo pipefail

host="${DEPLOY_HOST:-127.0.0.1}"
admin_port="${ADMIN_PORT:-18400}"
mobile_port="${MOBILE_PORT:-18401}"

check() {
  local name="$1"
  local url="$2"
  local expected="${3:-200}"
  local actual
  actual="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 "$url")"
  [[ "$actual" == "$expected" ]] || { echo "ERROR: ${name} returned ${actual}"; exit 1; }
  echo "OK: ${name} (${actual})"
}

check 'admin UI' "http://${host}:${admin_port}/"
check 'mobile H5' "http://${host}:${mobile_port}/"
check 'backend auth API' "http://${host}:${admin_port}/admin-api/system/auth/get-permission-info"
